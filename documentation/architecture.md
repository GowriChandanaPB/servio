# SERVIO
## Application Architecture

## 1. Architecture Overview

Servio follows a three-layer architecture consisting of:

1. Presentation Layer
2. Application Layer
3. Data Layer

### 1.1 Presentation Layer
**Technology:** React Native + Expo

Responsibilities:
- Display customer and administrator interfaces.
- Handle user interactions.
- Manage navigation between screens.
- Validate basic form inputs.
- Communicate with backend APIs.
- Display loading, success and error states.

### 1.2 Application Layer
**Technology:** Python + FastAPI

Responsibilities:
- Handle authentication and authorization.
- Process service-related requests.
- Manage booking creation and cancellation.
- Manage booking status transitions.
- Validate incoming API requests.
- Communicate with the PostgreSQL database.
- Return appropriate API responses.

### 1.3 Data Layer
**Technology:** PostgreSQL + SQLAlchemy

Responsibilities:
- Store customer and administrator accounts.
- Store service information.
- Store booking information.
- Maintain booking status history.
- Enforce database relationships and constraints.

## 2. System Communication

The React Native application communicates with FastAPI through REST APIs using HTTPS.

FastAPI processes requests, applies business rules and interacts with PostgreSQL through SQLAlchemy.

The backend returns JSON responses to the mobile application.

## 3. Technology Responsibilities

| Technology | Responsibility |
|---|---|
| React Native | Mobile UI |
| Expo | Mobile development environment |
| Expo Router | Application navigation |
| Axios | HTTP communication |
| Python | Backend programming |
| FastAPI | REST API development |
| SQLAlchemy | Database ORM |
| PostgreSQL | Relational database |
| Supabase | PostgreSQL hosting |
| Render | Backend hosting |
| JWT | Authentication |
| Argon2 | Password hashing |
| Postman | API testing |
| Figma | UI/UX design |
| GitHub | Source code management |
| EAS Build | Android APK generation |

## 4. Authentication and Authorization

- Passwords are stored as secure hashes using Argon2.
- JWT tokens are issued after successful authentication.
- Protected endpoints require valid authentication.
- Administrator endpoints require the administrator role.
- Customers can only access their own booking records.
- Administrator account creation is restricted to authorized setup.

## 5. Booking Processing

1. Customer submits a booking request.
2. FastAPI validates authentication and booking information.
3. Backend verifies the selected service.
4. Booking is saved in PostgreSQL.
5. Initial status is Pending.
6. Administrator reviews the request.
7. Backend validates the requested status transition.
8. Booking and booking history are updated.
9. Customer can retrieve the latest status.

## 6. Deployment Architecture

| Component | Deployment Platform |
|---|---|
| PostgreSQL database | Supabase |
| FastAPI backend | Render |
| Android application | Expo EAS Build |
| Source code | GitHub |

The deployed Android application communicates with the deployed FastAPI backend, which connects to the hosted PostgreSQL database.