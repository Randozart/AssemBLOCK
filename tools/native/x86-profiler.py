"""Collect a single trusted static fixture's retired-instruction samples."""

import ctypes
import errno
import fcntl
import hashlib
import json
import mmap
import os
import signal
import struct
import subprocess
import sys

PROGRAM = "/work/program"
WARMUP = 2
REPETITIONS = 7
PERIOD = 200_000
PAGE_COUNT = 16
SAMPLE_LIMIT = 4096
# (5**65_000_000 - 1) / 4 modulo 2**64, independently evaluated.
EXPECTED_RESULT = 0x5FCC2C45DA19F5C0


def observation(stdout):
    if len(stdout) != 16:
        raise ValueError("invalid-fixture-observation")
    result, duration = struct.unpack("<QQ", stdout)
    if result != EXPECTED_RESULT or not 0 < duration <= 2_000_000_000:
        raise ValueError("invalid-fixture-observation")
    return duration


def symbols():
    names = {f"fixture_{routine}_{edge}" for routine in ("hot", "cold") for edge in ("start", "end")}
    listing = subprocess.check_output(["/usr/bin/nm", "-n", PROGRAM], timeout=2, text=True)
    ranges = {}
    for line in listing.splitlines():
        fields = line.split()
        if len(fields) == 3 and fields[2] in names and fields[1] == "T":
            ranges[fields[2]] = int(fields[0], 16)
    if set(ranges) != names:
        raise ValueError("missing-profile-symbols")
    return ranges


def ring_bounds(ring):
    """Validate metadata for one drained, non-wrapping perf ring."""
    head, tail, start, size = struct.unpack_from("<QQQQ", ring, 1024)
    if tail != 0 or start != mmap.PAGESIZE or size != PAGE_COUNT * mmap.PAGESIZE or head > size:
        raise ValueError("profile-ring-overflow")
    return start, head


def record_header(ring, offset, remaining):
    """Read a record header without advancing beyond the published head."""
    if remaining < 8:
        raise ValueError("invalid-profile-record")
    kind, _, record_size = struct.unpack_from("<IHH", ring, offset)
    if not 8 <= record_size <= remaining:
        raise ValueError("invalid-profile-record")
    return kind, record_size


def sample_location(ring, kind, size, offset):
    """Decode an IP or reject producer-reported loss and throttling."""
    if kind in (2, 13):  # PERF_RECORD_LOST / PERF_RECORD_LOST_SAMPLES
        raise ValueError("lost-profile-samples")
    if kind in (5, 6):  # throttle / unthrottle
        raise ValueError("profile-event-throttled")
    if kind != 9:  # PERF_RECORD_SAMPLE
        return None
    if size != 16:  # Header plus the only selected payload, PERF_SAMPLE_IP.
        raise ValueError("invalid-profile-sample")
    return struct.unpack_from("<Q", ring, offset + 8)[0]


def read_samples(ring):
    """Retain a bounded sequence of complete instruction-pointer records."""
    start, head = ring_bounds(ring)
    samples = []
    cursor = 0
    while cursor < head:
        offset = start + cursor
        kind, size = record_header(ring, offset, head - cursor)
        location = sample_location(ring, kind, size, offset)
        if location is not None:
            samples.append(location)
        cursor += size
    if not samples:
        raise ValueError("empty-profile-capture")
    if len(samples) > SAMPLE_LIMIT:
        raise ValueError("too-many-profile-samples")
    return samples


def perf_fd(pid):
    attributes = ctypes.create_string_buffer(128)
    disabled = 1 << 0
    exclude_kernel = 1 << 5
    exclude_hv = 1 << 6
    enable_on_exec = 1 << 12
    struct.pack_into(
        "<IIQQQQQ", attributes, 0,
        0, 128, 1, PERIOD, 1, 0, disabled | exclude_kernel | exclude_hv | enable_on_exec,
    )
    libc = ctypes.CDLL(None, use_errno=True)
    fd = libc.syscall(298, attributes, pid, -1, -1, 8)
    if fd < 0:
        raise ValueError(f"perf-unavailable-{errno.errorcode.get(ctypes.get_errno(), 'UNKNOWN')}")
    return fd


def sample_program():
    with subprocess.Popen(
        ["/bin/sh", "-c", "kill -STOP $$; exec /work/program"], stdout=subprocess.PIPE,
    ) as child:
        try:
            _, stopped = os.waitpid(child.pid, os.WUNTRACED)
            if not os.WIFSTOPPED(stopped) or os.WSTOPSIG(stopped) != signal.SIGSTOP:
                raise ValueError("profile-child-not-stopped")
            fd = perf_fd(child.pid)
            try:
                with mmap.mmap(fd, (PAGE_COUNT + 1) * mmap.PAGESIZE, flags=mmap.MAP_SHARED,
                               prot=mmap.PROT_READ | mmap.PROT_WRITE) as ring:
                    child.send_signal(signal.SIGCONT)
                    stdout, _ = child.communicate(timeout=2)
                    if child.returncode != 0:
                        raise ValueError("profile-child-failed")
                    observation(stdout)
                    fcntl.ioctl(fd, 0x2401, 0)  # PERF_EVENT_IOC_DISABLE
                    # The child exited and the producer stopped before ring reads.
                    return read_samples(ring)
            finally:
                os.close(fd)
        finally:
            if child.poll() is None:
                child.kill()
                child.wait()


def main():
    with open(PROGRAM, "rb") as program:
        digest = hashlib.file_digest(program, "sha256").hexdigest()
    symbol_map = symbols()
    timings = []
    for iteration in range(WARMUP + REPETITIONS):
        run = subprocess.run([PROGRAM], capture_output=True, check=True, timeout=2)
        duration = observation(run.stdout)
        if iteration >= WARMUP:
            timings.append(duration)
    samples = sample_program()
    print(json.dumps({
        "artifactDigest": digest, "symbols": symbol_map, "warmup": WARMUP,
        "durations": timings, "locations": samples, "period": PERIOD,
    }, separators=(",", ":")))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
