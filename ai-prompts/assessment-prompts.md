# AI-Assisted Development Prompt Log

Tool used: GitHub Copilot in VS Code. These are concise summaries of prompts used during the project work, not verbatim transcripts. Generated changes were reviewed against the repository and validated where commands were available.

1. Audit the existing Servio frontend and backend against the mobile MVP requirements; identify incomplete flows, API dependencies, and submission gaps before changing code.
2. Implement all missing mobile screens and connect customer and administrator flows to the existing FastAPI endpoints without replacing the backend or using fake API success responses.
3. Fix customer booking and profile navigation issues while preserving the existing Expo Router architecture, authentication, and user changes.
4. Make the light/dark theme preference apply to every customer and admin route using the shared palette and reusable theme-aware components.
5. Diagnose the NavigationContainer initial-state failure and correct the root Expo Router layout so its navigator mounts synchronously.
6. Add a persistent, user-entered service-location picker and use the selected address as the booking form default without inventing an address endpoint.
7. Complete the Forgot Password screen while clearly identifying the missing backend recovery endpoint and avoiding a false reset-success response.
8. Check the MVP implementation, run backend tests and Android bundling, document verified results, and distinguish local validation from deployment/device work that still requires external setup.
