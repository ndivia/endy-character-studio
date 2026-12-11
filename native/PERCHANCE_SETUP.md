# Character — Native Perchance runtime 0.4.4

Official generator: https://perchance.org/endy-character
Architecture: Master Architecture 1.5 (2026-12-11).

The existing development branch is the source. No new generator, Pages deployment,
Cloudflare, mirror or staging host. The old public GitHub Pages version remains
available temporarily for backup/export and rollback. The native document loads
a single immutable source commit through the GitHub-backed jsDelivr CDN.
The editor executes in the Perchance document, not a GitHub iframe. The AI
adapter is the same native ai-text-plugin calling pattern used by Idea.

## Before changing the official generator

Save a copy of the current Perchance Lists and HTML for rollback. In the previous
Character at https://ndivia.github.io/endy-character-studio/ open Library and
Export library backup, then Export Card for the current workspace. Keep both
original files. Local browser storage is origin-bound: this is an explicit
migration, not an automatic transfer. Existing OC library backup includes all
preset kinds and their reference images; a workspace Card includes the current
character and context. Do not clear the old storage.

## Lists (official generator only)

~~~perchance
title = ENDY Creative Studio — Character
ai = {import:ai-text-plugin}
~~~

## HTML

~~~html
<div id="endyCharacterRoot" role="status">Loading Character…</div>
<script>
window.endyCharacterRuntime = {
  kind: "perchance-native",
  ready() {
    return (typeof root !== "undefined" && typeof root.ai === "function") ||
           typeof ai === "function";
  },
  async generate(instruction) {
    let engine;
    if (typeof root !== "undefined" && typeof root.ai === "function") {
      engine = options => root.ai(options);
    } else if (typeof ai === "function") {
      engine = options => ai(options);
    } else {
      throw new Error("AI Text Plugin unavailable");
    }
    const response = await engine({instruction: () => instruction});
    if (response?.stopReason === "error") throw new Error("AI generation failed");
    const text = typeof response === "string" ? response : response?.generatedText ?? response?.text ?? "";
    if (typeof text !== "string" || !text.trim()) throw new Error("Empty AI response");
    return text.trim();
  }
};
</script>
<script src="https://cdn.jsdelivr.net/gh/ndivia/endy-character-studio@7103a11ca8e26c30f8e9deb8824b60a6f0de05e5/native/loader.js"></script>
~~~

Save in the existing official generator. No separate generator is required.
The loader resolves all editor assets against the same commit, including the
optional existing Bridge module. The GitHub-backed CDN is a delivery dependency,
not a new execution environment. Its availability, Perchance script/DOM loading,
AI plugin access and storage permissions require an actual browser test.

## Migration and smoke test

1. Open official Character. Wait until local library is ready. Test ordinary
   selection, randomization, lock, atlas and compiler before importing.
2. Library > Import library backup. Confirm add/merge; existing entries are not
   silently replaced. Compare counts, names, references and all preset kinds.
3. Open Card > choose exported workspace Card. Check prompt, reference, locks,
   settings and unrelated Card sections. Reload and verify persistence.
4. Open AI · Enrich character. Choose detail area, optionally enter direction,
   Suggest details, review/edit, Add to Custom Details. It appends a native
   custom detail using the existing editor mutation/Undo; it does not rewrite
   selected attributes. Discard, error, timeout and stale state leave the
   original unchanged. Only compiled text and direction go to the plugin;
   no automatic AI calls, no images or library backup uploads.
5. Export backup and Card again; verify read-back. Repeat on Android.
6. Send/Edit/Library Picker integration is subsequent work. Existing adapter
   and exact allowlist are retained, but this new effective Perchance origin
   and reciprocal Image configuration have not been verified. Standalone does
   not load Bridge. Manual Card export remains usable.

## Compatibility

Krea and FLUX share one compiler; UI now exposes Natural Language
(FLUX / Krea2 / etc.). Legacy flux settings load as krea. The native wire
representation retains both historical profile keys with the same value;
Perchance and Illustrious remain separate, Structured JSON remains available.
Card schema and storage keys are unchanged. Existing files are not rewritten.
The previous Character Card 1.0/native schema 0.2.0 export is retained;
full multi-subject Card 1.1 editing is not added by this runtime move.

## Verification and limitations

730 logical assertions in the source test: 720 compiler equivalence cases
(3 families, 20 random samples each, 4 scopes, 3 modes), plus 10 checks of
Card compatibility, old syntax mapping, native AI append, preserved locks,
reference, compiled detail, stale rejection and Undo checkpoint.
No native AI call or actual browser run is claimed. The original automated
Bridge workflow is unchanged. The official Perchance source must be saved by
the owner if browser editing is unavailable. The old GitHub data is not deleted.
