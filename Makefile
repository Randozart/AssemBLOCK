BRIEV_ROOT ?= ../briev-lang
BRIEVC = $(abspath $(BRIEV_ROOT))/target/release/brievc

.PHONY: build test
build:
	mkdir -p build
	$(BRIEVC) build $(CURDIR)/index.rbv --out $(CURDIR)/build

test: build
	$(BRIEVC) test $(CURDIR)/tests/core-002.bv
	$(BRIEVC) test $(CURDIR)/tests/instructions.bv
	$(BRIEVC) test $(CURDIR)/tests/calculator.bv
	$(BRIEVC) test $(CURDIR)/tests/profiles.bv
	$(BRIEVC) test $(CURDIR)/tests/project.bv
	$(BRIEVC) test $(CURDIR)/tests/storage.bv
	$(BRIEVC) test $(CURDIR)/tests/edits.bv
	$(BRIEVC) test $(CURDIR)/tests/execution.bv
	$(BRIEVC) test $(CURDIR)/tests/flow.bv
	$(BRIEVC) test $(CURDIR)/tests/debug.bv
	$(BRIEVC) test $(CURDIR)/tests/emit.bv
	$(BRIEVC) test $(CURDIR)/tests/editor.bv
	$(BRIEVC) test $(CURDIR)/tests/academy.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/address-space.bv
	$(BRIEVC) test $(CURDIR)/tests/memory/typed-access.bv
	NODE_PATH=$(abspath $(BRIEV_ROOT))/node_modules BRIEVC=$(BRIEVC) node smoke.cjs
