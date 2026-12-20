#define _POSIX_C_SOURCE 200809L
#include <emmintrin.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define WIDTH 129
#define HEIGHT 73
#define STRIDE 136
#define SPRITE_WIDTH 95
#define SPRITE_HEIGHT 37
#define WARMUP 5
#define SAMPLES 21
#define BATCH 100

struct rectangle { int x, y, width, height; };
struct replay_step { int x, y; struct rectangle clip; };
static const struct replay_step replay[] = {
    {-4, -5, {0, 0, WIDTH, HEIGHT}},
    {12, 8, {17, 7, 85, 23}},
    {123, 32, {0, 0, WIDTH, HEIGHT}},
    {4, 69, {1, 0, 93, HEIGHT}},
    {1, 7, {-4, -1, 19, 20}},
    {WIDTH, 0, {0, 0, WIDTH, HEIGHT}},
};

static uint32_t interleaved[SPRITE_WIDTH * SPRITE_HEIGHT];
static uint32_t colors[SPRITE_WIDTH * SPRITE_HEIGHT];
static uint32_t masks[SPRITE_WIDTH * SPRITE_HEIGHT];
static uint32_t baseline[STRIDE * HEIGHT];
static uint32_t simd[STRIDE * HEIGHT];
static uint32_t planar[STRIDE * HEIGHT];
static volatile uint32_t witness;

static int smaller(int a, int b) { return a < b ? a : b; }
static int larger(int a, int b) { return a > b ? a : b; }

static struct rectangle clipped(struct replay_step step) {
    const int left = larger(0, larger(step.x, step.clip.x));
    const int top = larger(0, larger(step.y, step.clip.y));
    const int right = smaller(WIDTH, smaller(step.x + SPRITE_WIDTH, step.clip.x + step.clip.width));
    const int bottom = smaller(HEIGHT, smaller(step.y + SPRITE_HEIGHT, step.clip.y + step.clip.height));
    return (struct rectangle){left, top, larger(0, right - left), larger(0, bottom - top)};
}

static void seed_source(void) {
    for (unsigned i = 0; i < SPRITE_WIDTH * SPRITE_HEIGHT; ++i) {
        const uint32_t rgb = (i * UINT32_C(1664525) + UINT32_C(1013904223)) & UINT32_C(0xFFFFFF);
        const uint32_t alpha = i % 7 < 4 ? UINT32_C(0xFF000000) : 0;
        colors[i] = rgb | alpha;
        masks[i] = alpha ? UINT32_MAX : 0;
        interleaved[i] = colors[i];
    }
}

static void seed_frame(uint32_t *frame) {
    for (unsigned i = 0; i < STRIDE * HEIGHT; ++i) frame[i] = UINT32_C(0xF2345678) ^ i;
}

__attribute__((noinline, optimize("no-tree-vectorize")))
static void blit_scalar(uint32_t *frame, struct replay_step step) {
    const struct rectangle area = clipped(step);
    for (int row = 0; row < area.height; ++row) {
        const int to = (area.y + row) * STRIDE + area.x;
        const int from = (area.y + row - step.y) * SPRITE_WIDTH + area.x - step.x;
        for (int col = 0; col < area.width; ++col) {
            const uint32_t pixel = interleaved[from + col];
            if (pixel >> 24) frame[to + col] = pixel;
        }
    }
}

static __m128i merge(__m128i source, __m128i mask, const uint32_t *target) {
    const __m128i prior = _mm_loadu_si128((const __m128i_u *)target);
    return _mm_or_si128(_mm_and_si128(mask, source), _mm_andnot_si128(mask, prior));
}

__attribute__((noinline))
static void blit_sse2(uint32_t *frame, struct replay_step step) {
    const struct rectangle area = clipped(step);
    for (int row = 0; row < area.height; ++row) {
        uint32_t *target = frame + (area.y + row) * STRIDE + area.x;
        const uint32_t *source = interleaved + (area.y + row - step.y) * SPRITE_WIDTH + area.x - step.x;
        int col = 0;
        for (; col + 4 <= area.width; col += 4) {
            const __m128i pixels = _mm_loadu_si128((const __m128i_u *)(source + col));
            const __m128i binary = _mm_srai_epi32(pixels, 31);
            _mm_storeu_si128((__m128i_u *)(target + col), merge(pixels, binary, target + col));
        }
        for (; col < area.width; ++col) if (source[col] >> 24) target[col] = source[col];
    }
}

__attribute__((noinline))
static void blit_planar(uint32_t *frame, struct replay_step step) {
    const struct rectangle area = clipped(step);
    for (int row = 0; row < area.height; ++row) {
        uint32_t *target = frame + (area.y + row) * STRIDE + area.x;
        const int from = (area.y + row - step.y) * SPRITE_WIDTH + area.x - step.x;
        int col = 0;
        for (; col + 4 <= area.width; col += 4) {
            const __m128i pixels = _mm_loadu_si128((const __m128i_u *)(colors + from + col));
            const __m128i binary = _mm_loadu_si128((const __m128i_u *)(masks + from + col));
            _mm_storeu_si128((__m128i_u *)(target + col), merge(pixels, binary, target + col));
        }
        for (; col < area.width; ++col) if (masks[from + col]) target[col] = colors[from + col];
    }
}

static size_t first_difference(const uint32_t *reference, const uint32_t *candidate) {
    const size_t count = STRIDE * HEIGHT;
    for (size_t i = 0; i < count; ++i) if (reference[i] != candidate[i]) return i;
    return count;
}

static int verify_replay(void) {
    seed_frame(baseline);
    seed_frame(simd);
    seed_frame(planar);
    for (size_t i = 0; i < sizeof replay / sizeof replay[0]; ++i) {
        blit_scalar(baseline, replay[i]);
        blit_sse2(simd, replay[i]);
        blit_planar(planar, replay[i]);
        const size_t sse2_diff = first_difference(baseline, simd);
        const size_t planar_diff = first_difference(baseline, planar);
        if (sse2_diff != STRIDE * HEIGHT || planar_diff != STRIDE * HEIGHT) {
            fprintf(stderr, "mismatch checkpoint %zu interleaved %zu planar %zu\n", i, sse2_diff, planar_diff);
            return 0;
        }
        printf("checkpoint %zu ", i);
        const size_t bytes = sizeof baseline;
        if (fwrite(baseline, 1, bytes, stdout) != bytes) return 0;
    }
    return 1;
}

typedef void (*blitter)(uint32_t *, struct replay_step);

static uint64_t nanos(void) {
    struct timespec time;
    if (clock_gettime(CLOCK_MONOTONIC, &time)) exit(2);
    return (uint64_t)time.tv_sec * UINT64_C(1000000000) + (unsigned long)time.tv_nsec;
}

static uint64_t measure(blitter draw) {
    seed_frame(baseline);
    const uint64_t begin = nanos();
    for (int batch = 0; batch < BATCH; ++batch) {
        for (size_t i = 0; i < sizeof replay / sizeof replay[0]; ++i) draw(baseline, replay[i]);
    }
    const uint64_t end = nanos();
    witness ^= baseline[26 + STRIDE * 12];
    return end - begin;
}

int main(void) {
    seed_source();
    if (!verify_replay()) return 1;
    const blitter variants[] = {blit_scalar, blit_sse2, blit_planar};
    for (int sample = -WARMUP; sample < SAMPLES; ++sample) {
        uint64_t elapsed[3];
        for (int variant = 0; variant < 3; ++variant) {
            const int index = (sample + WARMUP + variant) % 3;
            elapsed[index] = measure(variants[index]);
        }
        if (sample >= 0) printf("\nsample %d %llu %llu %llu", sample,
            (unsigned long long)elapsed[0], (unsigned long long)elapsed[1], (unsigned long long)elapsed[2]);
    }
    puts("");
    return 0;
}
