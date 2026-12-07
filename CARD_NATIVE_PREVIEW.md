# Character Studio 0.3.3 — Native Card preview

Status: implementation preview, 7 December 2026. This is a proposed representation for interoperability testing, not a frozen ecosystem-wide ENDY Card schema. Follow Master Architecture 1.1. No Vision import, semantic resolver, external services or direct bridge.

## File contract used by this build

A UTF-8 JSON file, normally `<name>.endy.json`. All five sections are present when exported. Character Studio edits one character at a time.

```json
{
  "protocolVersion": "1.0",
  "metadata": {},
  "character": {
    "nativeData": {
      "schemaVersion": "0.2.0",
      "kind": "subject",
      "name": "",
      "family": "human",
      "phys": {"species": "human", "gender": "female"},
      "pose": {},
      "outfit": {"items": []},
      "locks": []
    },
    "promptContribution": {
      "syntax": "perchance",
      "density": "compact",
      "text": "woman",
      "profiles": {
        "perchance": "woman",
        "illustrious": "1girl",
        "krea": "Subject: woman.",
        "flux": "Subject: woman."
      }
    },
    "referenceImage": null,
    "editorSettings": {
      "mode": "quick",
      "syntax": "perchance",
      "density": "compact",
      "scope": "subject"
    }
  },
  "idea": {},
  "style": {},
  "references": {}
}
```

The example is illustrative. Native data is the editable state of the existing builder, not a reverse-engineered prompt. The contribution always represents the full subject, regardless of the preview scope; all four text profiles use the selected density. If the editor preview is JSON, Perchance is the primary text profile. An optional reference image is an object containing `name` and `dataUrl` (PNG, JPEG or WebP embedded as base64). The original selected image is embedded without intentional recompression. It is not sent to an image model.

### Editing and preservation

- Import only accepts protocol 1.0 and compatible single-character native data; unsupported native structures are rejected without applying changes. No guessing or conversion from prose.
- A missing known section is initialized to an empty object. Unrecognized top-level sections, Idea, Style, references and metadata are retained as opaque JSON. Unknown fields of the Character section are retained when editing a supported native character.
- Empty Character input retains the working character. Opening a different occupied character or a different attached context requires confirmation when replacing meaningful work; undo is available.
- Export with an attached context updates Character only. Explicit Clear Character section exports an empty Character object while preserving the other sections. Export character-only Card makes a separate standalone Card. Detach context explicitly removes the attachment from the workspace.
- Complete library presets retain their images and saved Card context; partial identity/pose/outfit presets remain native modular presets. Native JSON export is retained for compatibility and does not embed Card context or images. Library backup includes reference images and Card context.
- Image Studio will own multiple characters, slot binding and final assembly. Cardinality and the transport handshake must be agreed before enabling the bridge.

## Local persistence

IndexedDB database `endy-character-studio-native-033`, object store `records`. The workspace, attachment record and individual library entries are written in ordered transactions. The previous `endy-character-studio-020` localStorage record is retained during migration. With IndexedDB unavailable, localStorage is a limited fallback; failed writes are reported. This is browser/device-local storage, not automatic cloud synchronization. Export original Card files or library backups for portability.

Current upload guard: 5 MB per selected reference image; 50 MB per imported Card; 250 MB per imported library backup. Browser memory and storage quotas still apply. The image representation and limits are preliminary.

## Verification

Automated checks run against the implementation during development:
- 87 logical assertions for native data, prompt contribution, opaque section preservation, legacy custom details, image data and randomization.
- 32 assertions in a mocked DOM and mocked IndexedDB, including migration, import/cancel, library, clear/undo, persistence and recovery from an aborted queued write.
- 180 randomized export/import roundtrips across Human, Kemonomimi and Furry, Standard and Advanced, and three physical configurations.

These are not real browser, mobile, deployment, actual image-decoding or cross-Studio interoperability tests. Manual acceptance cases N01–N05 remain to be checked on real devices, followed by Image Studio integration. PNG metadata packaging is not implemented in this preview.
