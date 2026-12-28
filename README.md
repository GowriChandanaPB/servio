# Servio

Servio is an Android-focused local service booking MVP. Customers can register, browse services, submit and manage bookings, and update their profile. Administrators can manage services and bookings and review dashboard statistics.

## Repository Layout

- `frontend/`: React Native and Expo Router app (JavaScript)
- `backend/`: FastAPI API, SQLAlchemy models, Alembic migrations, and pytest suite
- `documentation/`: PRD, architecture, flows, diagrams, implementation tracker, and test report
- `ai-prompts/`: summarized prompts used during AI-assisted development

## Run The Backend

From `backend/`:

```sh
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Set `DATABASE_URL`, `SECRET_KEY`, and `CORS_ORIGINS` in `.env`. Apply migrations and start the API:

```sh
alembic upgrade head
uvicorn app.main:app --reload
```

The API docs are available at `http://127.0.0.1:8000/docs`; health checks are `/health` and `/health/database`. Create an administrator through the controlled script documented by `backend/app/scripts/create_admin.py`; public registration creates customer accounts only.

Run backend tests:

```sh
PYTHONPATH=. .venv/bin/pytest -q
```

## Run The Mobile App

From `frontend/`:

```sh
npm ci
cp .env.example .env
```

Set `EXPO_PUBLIC_API_URL` to the API base URL, including `/api/v1` (for example, `https://your-backend.example.com/api/v1`). This is a public client URL, not a credential. Do not put database passwords, JWT signing secrets, or Supabase service-role keys in the frontend.

Start Expo:

```sh
npx expo start
```

For Android development, start the backend on an address reachable from the Android device and set the API URL accordingly. Do not commit machine-specific LAN addresses.

## Android Builds

`frontend/eas.json` configures `preview` as an internal APK build and `production` as an Android app bundle. To build a preview APK:

```sh
cd frontend
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```

Before building, link the Expo project when prompted and set `EXPO_PUBLIC_API_URL` in the EAS environment to the deployed API base URL, including `/api/v1`. The EAS account/project link, hosted API, APK installation, and physical-device flow checks are deployment tasks and are not represented as completed by local bundle exports.

## Current Verification

- Backend pytest suite: see [documentation/test-report.md](documentation/test-report.md).
- Android JavaScript export: run `cd frontend && npx expo export --platform android`.
- EAS APK and on-device testing require account/project configuration and a reachable deployed backend.
- The Figma design link was not accessible for frame-by-frame verification; see [documentation/mobile-screen-tracker.md](documentation/mobile-screen-tracker.md).

## Important MVP Boundaries

- Payment selection is demonstrative; the app creates a booking but does not collect payment.
- Addresses are saved locally on the device; there is no address API.
- Notifications shown in the app are labeled preview samples; live notification delivery needs backend support.
- Password recovery, provider assignment, and review persistence do not have backend endpoints yet.
