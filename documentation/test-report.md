# Servio MVP Test Report

**Verification date:** 2026-12-29  
**Scope:** Local source and build checks only. This report does not claim a hosted deployment, installed APK, or physical-device run.

## Executed Checks

| Check | Result | Evidence / command |
|---|---|---|
| Backend automated tests | PASS | `cd backend && PYTHONPATH=. .venv/bin/pytest -q` -> 40 passed, 1 Starlette/httpx deprecation warning. |
| Booking API regression tests | PASS | `cd backend && PYTHONPATH=. .venv/bin/pytest -q tests/test_bookings.py` -> 6 passed. Assertions cover the service summary in create/list responses, ownership, cancellation, history, validation, and pagination. |
| Android JavaScript export | PASS | `cd frontend && npx expo export --platform android` -> Metro bundled the Expo Router entry and exported an Android bundle. |
| Changed frontend file diagnostics | PASS | VS Code diagnostics reported no errors for the modified booking screens, theme/route fixes, and current additions. |
| EAS profile JSON parse | PASS | `frontend/eas.json` parsed successfully during the APK-profile setup. |

## Assignment Coverage Observed In Source

- Customer registration/login and administrator authorization use existing FastAPI endpoints.
- Service browse/detail and admin CRUD/image upload routes are wired to the existing API.
- Booking creation, list/detail, cancellation, status management, and booking history are implemented; customer booking responses now include a service summary.
- Booking schedules expose consecutive non-overlapping two-hour choices. The backend validates slot formatting, but does not calculate provider availability or prevent provider conflicts because provider assignment is outside the data model.
- Checkout displays the service price persisted by the backend. No payment is collected.
- User profile updates are supported by `PATCH /auth/me`.
- Admin dashboard statistics, service management, booking management, and route role gating are implemented.
- Light/dark selection is persisted and route styles are palette-driven in code. The exact Figma designs were not available for visual comparison.

## Not Executed / External Dependencies

| Check | Status | Why |
|---|---|---|
| Customer/admin flows against deployed PostgreSQL | NOT RUN | No hosted database/API verification was available in this local check. |
| Render deployment and `/docs` verification | NOT RUN | Requires the owner's Render account, configured database URL, CORS origins, and signing secret. |
| Supabase storage upload against production | NOT RUN | Requires the owner's storage configuration and credentials. |
| EAS APK cloud build | NOT RUN | Requires an authenticated Expo account, linked EAS project, and EAS API URL environment value. |
| APK installation and physical Android flow tests | NOT RUN | No device/emulator test session was available. |
| Figma frame-by-frame visual comparison | NOT RUN | The shared Figma file was sign-in gated in the available session; no frame export was present. |
| Live password reset / notification / provider / review flows | NOT AVAILABLE | The backend has no corresponding reset, notification, provider-assignment, or review-persistence endpoints. |

## Known Follow-up

1. Configure Render and Supabase values, deploy, and verify database health plus API docs.
2. Link the Expo project, set `EXPO_PUBLIC_API_URL` in EAS, build the `preview` APK, install it, and execute the Android flow checklist.
3. Run customer and admin registration/login, booking lifecycle, image upload, role-guard, profile update, and theme-persistence flows against the deployed API.
4. Provide an accessible Figma session or exported frames before claiming visual parity or completing the 98-screen mapping.
