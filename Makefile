.DEFAULT_GOAL := build
.PHONY: compiler
ifeq ($(origin BRIEV_ROOT),undefined)
BRIEV_ROOT := target/briev/$(file <briev.lock)
compiler:
	bash tools/prepare-briev.sh
else
compiler:
	test -x "$(abspath $(BRIEV_ROOT))/target/release/brievc"
endif
BRIEVC = $(abspath $(BRIEV_ROOT))/target/release/brievc

.PHONY: build test format-check
build: compiler
	mkdir -p build
	$(BRIEVC) build $(CURDIR)/index.rbv --out $(CURDIR)/build

	# RBV head supports icons but does not yet accept manifest or touch-icon links.
	cp identity/blueprint.svg identity/icon.svg identity/icon-180.png identity/icon-192.png identity/icon-512.png identity/app.webmanifest build/
	sed -i '/^<title>AssemBLOCK<\/title>$$/a <link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><meta name="theme-color" content="#10479d">' build/index.html
	grep -q 'rel="manifest"' build/index.html

format-check:
	node --test tools/check-format.test.cjs
	node tools/check-format.cjs

test: build format-check
	$(BRIEVC) test $(CURDIR)/tests/core-002.bv
	$(BRIEVC) test $(CURDIR)/tests/instructions.bv
	$(BRIEVC) test $(CURDIR)/tests/calculator.bv
	$(BRIEVC) test $(CURDIR)/tests/profiles.bv
	$(BRIEVC) test $(CURDIR)/tests/profiler.bv
	$(BRIEVC) test $(CURDIR)/tests/perf/compare.bv
	$(BRIEVC) test $(CURDIR)/tests/perf/blitter.bv
	$(BRIEVC) test $(CURDIR)/tests/modules.bv
	$(BRIEVC) test $(CURDIR)/tests/project.bv
	$(BRIEVC) test $(CURDIR)/tests/storage.bv
	$(BRIEVC) test $(CURDIR)/tests/definitions.bv
	$(BRIEVC) test $(CURDIR)/tests/edits.bv
	$(BRIEVC) test $(CURDIR)/tests/execution.bv
	$(BRIEVC) test $(CURDIR)/tests/flow.bv
	$(BRIEVC) test $(CURDIR)/tests/debug.bv
	$(BRIEVC) test $(CURDIR)/tests/trace.bv
	$(BRIEVC) test $(CURDIR)/tests/emit.bv
	$(BRIEVC) test $(CURDIR)/tests/editor.bv
	$(BRIEVC) test $(CURDIR)/tests/academy.bv
	$(BRIEVC) test $(CURDIR)/tests/mov-academy.bv
	$(BRIEVC) test $(CURDIR)/tests/ticket-routine.bv
	$(BRIEVC) test $(CURDIR)/tests/academy-store.bv
	$(BRIEVC) test $(CURDIR)/tests/academy-grade.bv
	$(BRIEVC) test $(CURDIR)/tests/academy-guide.bv
	$(BRIEVC) test $(CURDIR)/tests/view/academy_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/view/lab_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/view/editor_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/view/layout_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/view/machine_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/view/module_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/view/editor_view.bv
	$(BRIEVC) test $(CURDIR)/tests/view/picker_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/view/graph_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/view/definition_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/view/library_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/target_compare.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/encoding_lab.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/memory_sidecar.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/memory_word.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/memory_record.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/machine_adder.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/machine_lens.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/calculator.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/machine_ripple.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/academy_attempt_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/controllers/academy_storage_rows.bv
	$(BRIEVC) test $(CURDIR)/tests/encoding.bv
	$(BRIEVC) test $(CURDIR)/tests/compare.bv
	$(BRIEVC) test $(CURDIR)/tests/tickets.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/address-space.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/typed-access.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/endianness-alignment.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/address-pointer.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/watchpoints.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/history.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/sidecar.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/inventory-program.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/inventory-search.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/inventory-scan-program.bv
	$(BRIEVC) test $(CURDIR)/tests/machine.bv
	$(BRIEVC) test $(CURDIR)/tests/pipeline.bv
	$(BRIEVC) test $(CURDIR)/tests/framebuffer.bv
	$(BRIEVC) test $(CURDIR)/tests/input.bv
	$(BRIEVC) test $(CURDIR)/tests/pixel-lesson.bv
	$(BRIEVC) test $(CURDIR)/tests/arcade.bv
	$(BRIEVC) test $(CURDIR)/tests/world.bv
	$(BRIEVC) test $(CURDIR)/tests/pool.bv
	$(BRIEVC) test $(CURDIR)/tests/crowd.bv
	$(BRIEVC) test $(CURDIR)/tests/world-save.bv
	$(BRIEVC) test $(CURDIR)/tests/saves-lesson.bv
	$(BRIEVC) test $(CURDIR)/tests/boot/board.bv
	BRIEVC=$(BRIEVC) node --test $(CURDIR)/tests/boot/system.test.cjs
	$(BRIEVC) test $(CURDIR)/tests/assets.bv
	BRIEVC=$(BRIEVC) node --test $(CURDIR)/tests/assets.test.cjs
	BRIEVC=$(BRIEVC) node --test $(CURDIR)/tests/perf/native-profile.test.cjs
	node --test $(CURDIR)/tests/perf/x86-blitter.test.cjs
	$(BRIEVC) test $(CURDIR)/tests/inspect.bv
	$(BRIEVC) test $(CURDIR)/tests/stack.bv
	$(BRIEVC) test $(CURDIR)/tests/abi.bv
	$(BRIEVC) test $(CURDIR)/tests/layout/structure-layout.bv
	$(BRIEVC) test $(CURDIR)/tests/roundtrip/import.bv
	$(BRIEVC) test $(CURDIR)/tests/library.bv
	$(BRIEVC) test $(CURDIR)/tests/isolation/runner.bv
	BRIEVC=$(BRIEVC) node --test $(CURDIR)/tests/isolation/host.test.cjs $(CURDIR)/tests/isolation/native.test.cjs
	NODE_PATH=$(abspath ../briev-lang)/node_modules BRIEVC=$(BRIEVC) node smoke.cjs
	NODE_PATH=$(abspath ../briev-lang)/node_modules node tests/mov-academy-smoke.cjs
	NODE_PATH=$(abspath ../briev-lang)/node_modules node tests/pipeline-smoke.cjs
