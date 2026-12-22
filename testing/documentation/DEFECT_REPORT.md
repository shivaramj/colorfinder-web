# Defect Report (`DEFECT_REPORT.md`)

Generated from actual execution of `npm run test:all` (`428` total tests: `390` passed, `38` failed).

## Summary of Failures by Root Cause

### 1. Environment / Runtime Dependency (28 failures)
- **Affected IDs**: `API-003`, `API-065`..`API-072`, `INT-005`, `INT-006`, `SEC-025`, `PERF-001`..`PERF-003`, `PERF-016`, `REL-008`, `AI-001`..`AI-010`, `AI-012`.
- **Root Cause**: `FastAPI ML TFLite` server (`http://127.0.0.1:8000`) could not start inside the isolated sandboxed shell because `ai_edge_litert` / `tensorflow-cpu` native DLLs failed initialization (`DLL load failed`), resulting in `connect ECONNREFUSED 127.0.0.1:8000`.
- **Note**: When started from the user's native Windows terminal (`uvicorn main:app --host 127.0.0.1 --port 8000`), FastAPI TFLite returns HTTP 200.

### 2. Android Appium Session / UI Timing (8 failures)
- **Affected IDs**: 8 tests in `AND-001`..`AND-080` (`72` passed, `8` failed).
- **Root Cause**: Real-device Appium UI timing / activity state transitions on `00116648X000117` (Android 16).

### 3. Test Assertion / Data Isolation (2 failures)
- **`INT-003`**: Expected `1` matching `#ABCDEF` row in `colors`, found `3` (previous test runs left `#ABCDEF` rows before `cleanup` ran).
- **`WEB-001` / `WEB-084`** (1 Web Selenium failure out of 84): 83/84 passed.

## Application-Level Security Defects Identified
See `SECURITY_ASSESSMENT.md` (`SEC-F01` through `SEC-F06`).
