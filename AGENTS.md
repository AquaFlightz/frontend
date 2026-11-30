# frontend — SAP Fiori Elements V4 / SAPUI5 Agent Instructions

You are operating on **frontend**, an **SAP Fiori Elements V4** (List Report & Object Page) application built with **SAPUI5 1.151.1**, **TypeScript (`strict: true`)**, `@ui5/cli`, and `@sap-ux/ui5-middleware-fe-mockserver`.

## Architecture & Service Contract
- **Main Service URI**: `/sap/opu/odata4/sap/zapi_backend_o4/srvd_a2x/sap/zapi_backend_o4/0001/`
- **Main Entity Set**: `ZC_TBL_SUPPL_TEXT` (`ZC_TBL_SUPPL_TEXTList`, `ZC_TBL_SUPPL_TEXTObjectPage`)
- **Offline Mock Server**: Configured in `ui5-mock.yaml` using `webapp/localService/mainService/metadata.xml` (`generateMockData: true`, `mockdataPath: ./webapp/localService/mainService/data`).
- **UI Annotations**: `webapp/annotations/annotation.xml`
- **Routing & App Config**: `webapp/manifest.json`, `webapp/Component.ts`, `webapp/i18n/i18n.properties`

## Operating Boundaries & Mandatory Protocols (GH-600 Domains 2, 4 & 6)
1. **UI5 MCP Protocol**: Before making UI5 or TypeScript changes, call `@ui5/mcp-server` `get_guidelines`. After edits, run `run_ui5_linter` and `run_manifest_validation`.
2. **Fiori MCP Protocol**: When modifying Fiori Elements pages, annotations, or configurations via `fiori-mcp`, strictly follow the 3-step sequence: `list_functionality` → `get_functionality_details` → `execute_functionality`.
3. **Offline Mockserver First**: Validate UI and OData changes locally against `ui5-mock.yaml` without assuming live SAP backend connectivity.
4. **Branch Isolation**: Never commit or push directly to `master` or `main`.
5. **Mandatory Evaluation**: After any edit, run:
   ```powershell
   node .agents/plugins/aquaflightz-frontend/skills/fiori-verify/scripts/verify-frontend.mjs
   ```
