---
trigger: glob
globs: "**/webapp/**/*, **/ui5*.yaml"
description: SAP Fiori Elements V4 annotations, mockserver metadata, and OPA5 test guardrails.
---

# Fiori Elements V4 & Local Mockserver Guardrails

1. **Mock Metadata Synchronization**:
   - Keep `webapp/localService/mainService/metadata.xml` strictly aligned with `zbackend` (`ZC_TBL_SUPPL_TEXT` and `ZAPI_BACKEND_O4`).
   - Do not invent OData properties in `annotation.xml` or `manifest.json` that are absent from `metadata.xml`.
2. **Auto-Generated Integration Tests**:
   - Never manually edit `webapp/test/integration/*.gen.ts`, `pages/*.gen.ts`, or `types/*.gen.d.ts` (overwritten by Fiori tools).
   - Add custom OPA5 journeys as separate `.ts` files following `JourneyRunner.ts`.
3. **Strict TypeScript & ESLint**:
   - All TypeScript files under `webapp/` must pass `npm run ts-typecheck` (`tsc --noEmit`) and `npm run lint` (`@sap-ux/eslint-plugin-fiori-tools`) with zero errors.
4. **i18n Compliance**:
   - Place user-facing labels and titles in `webapp/i18n/i18n.properties` rather than hardcoding strings in `manifest.json` or `annotation.xml`.
