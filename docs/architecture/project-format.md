# Project format and persistence

Proposed v1 exchange contract. The prototype currently loses session state on reload. Do not promise import until the project package passes. Use readable UTF-8 JSON with stable key ordering, order-preserving arrays and explicit schema versions. Keep machine-sized values as canonical decimal strings to avoid rounding in host tools.

```json
{
  "schema": 1,
  "nextId": "5",
  "entry": "2",
  "modules": [
    {
      "id": "1",
      "name": "main",
      "bodies": [
        {
          "id": "2",
          "kind": "entry",
          "name": "shipment",
          "exit": "ret",
          "instructions": [
            {"id":"3","op":"mov","args":[{"reg":"r0"},{"imm":"6"}],"overrides":{}},
            {"id":"4","op":"add","args":[{"reg":"r0"},{"reg":"r0"},{"reg":"r0"}],"overrides":{}}
          ]
        }
      ]
    }
  ],
  "profiles": [],
  "fixtures": [],
  "assets": []
}
```

For v1, IDs are unique positive decimal strings across semantic objects. References name IDs. Validate the next-ID high-water mark. Operand objects have exactly one tagged payload. Start with the demonstrated forms, document every extension and version incompatible changes. Overrides are keyed by target ID and hold typed alternative sequences and declared effects. Reject unknown schema versions and unrecognized semantic fields intact. Empty profiles mean portable only. The entry exit is emitted exactly once. Never infer a hidden architecture from UI layout.

## Save and recovery

Validate size, depth, collection counts, names, duplicate keys and IDs, references, asset digests and relative paths before replacing live state. Disallow parent traversal, absolute paths and external fetches on import. Report the first failing path. Migrate copies one version at a time and preserve original bytes until validation succeeds. Unknown versions can still be downloaded unchanged.

Stage writes to a new generation and validate before changing the current pointer. Retain a last-good generation. Detect stale concurrent revisions, quota failures, storage denial and interrupted writes. Keep an unsaved indicator and offer manual export. On startup choose the newest verified generation and explain any recovery. Browser origin and profile changes require explicit export/import. No account is needed.

## Separation

Project content, build profiles, asset manifests and deterministic tests are shareable. Selection, open tracks, inspector layout and machine paths stay local. Keep attempts and scores separately versioned by assignment. Forking an Academy attempt creates an independent document and carries fixtures without granting stars. Returning a solution rechecks assignment criteria. The planned source-first decision is in [source generation](source-generation.md).
