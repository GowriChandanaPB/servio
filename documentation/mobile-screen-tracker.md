# Servio Mobile Screen Tracker

## Audit Scope

The frontend audit found 22 implemented Expo Router screens: 16 customer-facing screens (including onboarding and authentication) and 6 administrator screens. The Figma design link requires sign-in and exposes no frame inventory to this workspace, so the 98 design frames cannot yet be mapped screen by screen. The route table below is the verified code inventory, not a claim that it represents all 98 Figma frames.

Status meanings: **Fully implemented** means design, navigation, behavior, and relevant theme have all been verified; **Partially implemented** means a route exists but one or more of those areas is incomplete; **Not implemented** means the route/feature is absent.
Dark theme is now palette-driven in the listed routes, but exact Figma parity is unverified because the design file is inaccessible here.

## Route Inventory

| Screen / route | Role | Light theme | Dark theme | Navigation | Functionality / notes |
|---|---|---|---|---|---|
| `/` | Customer/Admin | Partially implemented | Implemented (Figma unverified) | Partially implemented | Session routing honors persisted onboarding completion. |
| `/onboarding` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Local slides and auth links exist; image artwork is unchanged. |
| `/login` | Customer/Admin | Partially implemented | Implemented (Figma unverified) | Partially implemented | Uses existing auth API and links to `/forgot-password`. |
| `/forgot-password` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Email validation and backend limitation notice; reset submission requires a recovery API. |
| `/register` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Uses existing auth API; validation is basic. |
| `/home` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | API services/search work; user-entered service addresses can be saved and selected locally. |
| `/services` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | API listing with query/category/price filtering and price sort; ratings/date availability are unsupported by current data. |
| `/filters` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Category, price, and price sorting apply; rating and schedule availability cannot be resolved by current APIs. |
| `/service-details` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | API-backed details and booking entry. |
| `/booking-schedule` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Draft capture and selected-address prefill work; visible two-hour choices do not overlap. Backend provider availability/conflict checks are not implemented. |
| `/booking-summary` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Draft summary shows the service price returned by the backend; online payment is not implemented. |
| `/payment` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Creates bookings through API using the backend service price; no payment processor is integrated. |
| `/payment-result` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Displays booking outcome; no payment verification. |
| `/bookings` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Loads customer bookings, shows service names, and has retryable API errors. |
| `/booking-details` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Loads booking details and history from API. |
| `/cancel-booking` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Calls cancellation API; reason is not accepted by backend contract. |
| `/provider` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Assignment-pending content; no provider endpoint exists. |
| `/review` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Local form only; review persistence endpoint is absent. |
| `/profile` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Editable name/phone via `PATCH /auth/me`. |
| `/settings` | Customer/Admin | Partially implemented | Implemented (Figma unverified) | Partially implemented | Persistent light/dark selector added. |
| `/notifications` | Customer | Partially implemented | Implemented (Figma unverified) | Partially implemented | Displays labeled preview notifications; no live notifications endpoint exists. |
| `/admin` | Admin | Partially implemented | Implemented (Figma unverified) | Partially implemented | Dashboard API is connected; admin route group checks authenticated role. |
| `/admin/services` | Admin | Partially implemented | Implemented (Figma unverified) | Partially implemented | Service list and delete API are connected. |
| `/admin/service-form` | Admin | Partially implemented | Implemented (Figma unverified) | Partially implemented | Create/edit and image upload use existing APIs. |
| `/admin/bookings` | Admin | Partially implemented | Implemented (Figma unverified) | Partially implemented | Admin list API and local status filter exist. |
| `/admin/booking-details` | Admin | Partially implemented | Implemented (Figma unverified) | Partially implemented | Detail and status update APIs are connected. |
| `/admin/profile` | Admin | Partially implemented | Implemented (Figma unverified) | Partially implemented | Editable supported name/phone fields, settings link, and sign-out. |

## Missing Screen Families From The Request

These are not present as dedicated routes in the audited app. Their exact Figma inventory and design remain unverified until the Figma file is accessible.

| Feature family | Customer/Admin | Status | Backend dependency |
|---|---|---|---|
| Addresses and address selection | Customer | Partially implemented | User-entered addresses are saved locally; no address API found in the provided endpoint set. |
| Notification records and delivery | Customer | Partially implemented | Preview-only sample cards shown; live notification delivery still needs a backend endpoint. |
| Full-app theme migration | Customer/Admin | Implemented in code | All routes now use active light/dark palette; Figma visual parity remains unverified. |
| Help and support | Customer | Not implemented | No support API found. |
| Provider details and assignment | Customer | Not implemented | No provider API found. |
| Password reset delivery | Customer | Not implemented | Forgot Password screen exists; no recovery endpoint found, so no reset email is sent. |
| Review submission | Customer | Not implemented | No review endpoint found. |
| Provider slot availability | Customer/Admin | Not implemented | No provider schedules or availability API/data model exists; current booking slots are selectable fixed windows only. |

## Progress

- Phase 1 audit: complete for the accessible frontend source; Figma frame audit blocked by sign-in.
- Known app routes: 27 (22 existing plus service details, customer profile, settings, notifications, and forgot-password routes).
- Known routes with fully verified design/theme/functionality: 0 of 27. This is a verification count, not a claim that none of the existing screens work.
- Figma frames individually mapped: 0 of 98.
- Phase 2: theme architecture and route-level palette migration complete in code; exact Figma theme parity cannot be verified while file access is gated.
- Phase 3: partial; missing service details/profile/notifications destinations added, and service search/price filters connect to actual API results.
- Phase 4 customer dark palette support: complete in code; per-frame Figma comparison remains blocked.
- Phase 6 administrator dark palette support: complete in code; per-frame Figma comparison remains blocked.
- Remaining phases and end-to-end device flow testing: not complete.
- Android bundle validation: passed after the latest changes. Backend suite: 40 passed. Changed-file editor diagnostics are clean. Device-level flow tests have not been run.
- Submission artifacts: root setup README, AI prompt log, and local test report added; APK, demo video, live deployment verification, and screenshots remain external/pending.
- APK build profile: added as the EAS `preview` profile; build execution still requires an Expo account/project link and configured API URL.

## Verification Needed To Complete The 98-Frame Audit

Provide a Figma-accessible session or export the design frames (PDF/images plus frame names). Until then, implementing exact spacing, typography, screen inventory, and light/dark equivalents would require guessing and would risk redesigning existing screens contrary to the project constraints.