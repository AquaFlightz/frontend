---
name: fiori-verify
description: >-
  Runs the full frontend evaluation pipeline: TypeScript typecheck, ESLint,
  UI5 production build, and optional local mockserver metadata probe. Use after
  any edit to frontend/ or during QA verification.
---

# Frontend Evaluation & Mockserver Verification

## Steps

1. Run static checks and build from the `frontend` root:
   ```powershell
   node .agents/plugins/aquaflightz-frontend/skills/fiori-verify/scripts/verify-frontend.mjs
   ```
2. To also verify that `ui5-mock.yaml` serves `/sap/opu/odata4/sap/zapi_backend_o4/srvd_a2x/sap/zapi_backend_o4/0001/$metadata` locally:
   ```powershell
   node .agents/plugins/aquaflightz-frontend/skills/fiori-verify/scripts/verify-frontend.mjs --with-mock-probe
   ```
3. Run `@ui5/mcp-server` `run_ui5_linter` and `run_manifest_validation` to catch deprecated UI5 APIs or manifest schema errors.
4. All checks must exit `0` before marking a task complete.
