# R4 slice: pure module-tree presentation projection

Date: 2026-12-26 00:15:00 +0100 CET (Europe/Amsterdam)
Baseline: main at 90ce901

Purpose: move the module-tree presentation lookups and the ModuleTreeRow
projection out of index.rbv into a pure view module, leaving index.rbv with
only the model mutations and thin adapters.

Scope: src/view/module_rows.bv with ModuleTreeRow and the pure lookups:
projectModuleIndex, moduleIdAtIndex, moduleNameAtIndex, moduleEntryBodyAtIndex,
modulePathForId, moduleNameById, modulePathDisplay, moduleEntryBodyId,
moduleLiveBodyCount, moduleImportSummary, buildModuleRows,
moduleBuildSummaryText, moduleActiveSummary, moduleNameTaken,
validProjectModuleName, moduleIdForProject, moduleNameForProject.
Tests under tests/view/module_rows.bv.

Invariants: models unchanged, DOM IDs and single-writer bindings unchanged.

Verification: controller tests, brievc check, full make test, smoke.
