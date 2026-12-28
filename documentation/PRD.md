# SERVIO
## Project Requirement Document (PRD)

**Project Name:** Servio  
**Project Type:** Local Service Booking and Management Application  
**Platform:** Android  
**Document Version:** 1.0  
**Development Duration:** 3 Days

---

## 1. Introduction

Servio is a mobile application designed to simplify the process of booking local home services such as AC repair, plumbing, electrical services, home cleaning and appliance servicing.

The application provides a platform for customers to browse services, view pricing, schedule appointments and track booking statuses.

It also provides an administrator interface to manage customer bookings, approve or reject requests and monitor booking statistics.

## 2. Problem Statement

Finding reliable home service professionals and scheduling appointments can be difficult for customers.

Traditional booking methods often depend on phone calls and manual appointment management, making it difficult to track bookings and maintain customer records.

Local service businesses also face challenges in managing multiple appointments and updating customers about booking statuses.

## 3. Proposed Solution

Servio provides a centralized mobile application for home service booking and appointment management.

Customers can:
- Register and log in.
- Browse available services.
- View service descriptions and pricing.
- Select appointment dates and time slots.
- Submit service booking requests.
- Track booking statuses.
- View booking history.
- Cancel eligible bookings.
- Manage their profiles.

Administrators can:
- Log in securely.
- View all customer bookings.
- Access customer and service details.
- Approve or reject booking requests.
- Update booking statuses.
- View basic booking statistics.

## 4. Project Objectives

- Simplify the home service booking process.
- Provide transparent service information and pricing.
- Allow customers to manage their appointments.
- Enable administrators to manage bookings efficiently.
- Maintain accurate customer and booking records.
- Provide secure authentication and role-based access.

## 5. Target Users

### 5.1 Customers
Individuals looking for home maintenance, repair and cleaning services.

### 5.2 Administrators
Local service business owners or staff responsible for managing appointments and customer requests.

## 6. Functional Requirements

### 6.1 Authentication
- Customer registration.
- Customer login.
- Administrator login.
- Secure password storage.
- Role-based access control.

### 6.2 Home
- Display available service categories.
- Display popular services.
- Provide service search and browsing.

### 6.3 Service Management
- Display service details.
- Display service descriptions.
- Display service pricing.
- Organize services by category.

### 6.4 Booking Management
- Select a service.
- Select booking date.
- Select available time slot.
- Submit booking request.
- Store booking information.
- Assign initial booking status as Pending.

### 6.5 My Bookings
- View current bookings.
- View previous bookings.
- View booking details.
- Track booking status.
- Cancel eligible bookings.

### 6.6 Customer Profile
- View customer information.
- Update name and phone number.
- View account information.

### 6.7 Administrator Dashboard
- View total bookings.
- View pending bookings.
- View confirmed bookings.
- View completed bookings.
- View all customer bookings.

### 6.8 Administrator Booking Management
- View booking details.
- View customer information.
- Approve pending bookings.
- Reject pending bookings.
- Mark confirmed bookings as completed.

## 7. Non-Functional Requirements

- Secure password hashing.
- JWT-based authentication.
- Role-based API authorization.
- Input validation.
- Proper database relationships.
- Error handling and meaningful error messages.
- Responsive mobile interface.
- Reliable backend communication.
- Data consistency and integrity.

## 8. Technology Stack

| Component | Technology |
|---|---|
| Mobile frontend | React Native |
| Mobile framework | Expo |
| Programming language | JavaScript |
| Backend | Python |
| Backend framework | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database hosting | Supabase |
| Backend hosting | Render |
| UI/UX design | Figma |
| Version control | Git and GitHub |
| API testing | Postman |
| Android build | Expo EAS Build |

## 9. Application Architecture

Servio follows a three-layer architecture:

1. Presentation Layer: React Native application for customer and administrator interfaces.
2. Application Layer: FastAPI backend responsible for authentication, business logic and API operations.
3. Data Layer: PostgreSQL database responsible for storing users, services, bookings and booking history.

The mobile application communicates with the backend through REST APIs over HTTPS.

## 10. Booking Workflow

1. Customer selects a service.
2. Customer selects a date and time slot.
3. Customer submits a booking request.
4. Backend validates the request.
5. Booking is saved with Pending status.
6. Administrator reviews the booking.
7. Administrator approves or rejects the request.
8. Customer can view the updated status.
9. Confirmed bookings can subsequently be marked Completed.

## 11. Booking Statuses

| Status | Description |
|---|---|
| Pending | Booking submitted and awaiting administrator approval |
| Confirmed | Booking approved by administrator |
| Rejected | Booking rejected by administrator |
| Completed | Service successfully completed |
| Cancelled | Booking cancelled by customer |

## 12. Project Scope

### Included in MVP
- Customer authentication.
- Administrator authentication.
- Service categories and listings.
- Service details and pricing.
- Booking creation.
- Booking history.
- Booking cancellation.
- Booking status tracking.
- Administrator dashboard.
- Administrator booking management.
- Customer profile management.

### Excluded from Initial MVP
- Online payment gateway.
- Live service-provider tracking.
- In-app messaging.
- Advanced notification system.
- Separate service-provider accounts.

## 13. Assumptions and Constraints

- The application is developed primarily for Android.
- The initial service listings use sample data.
- Only two user roles are supported: Customer and Administrator.
- Administrator accounts are created through a controlled setup process, not public registration.
- Administrators manually approve or reject booking requests.
- A customer can cancel only eligible bookings.
- Internet connectivity is required for backend operations.

## 14. Expected Deliverables

- Project Requirement Document.
- User stories and acceptance criteria.
- Customer and administrator user-flow diagrams.
- Application architecture diagram.
- Database schema and ER diagram.
- Figma UI/UX designs.
- GitHub repository.
- Backend source code and API documentation.
- React Native application source code.
- Deployed backend.
- Working Android APK.
- Testing report.
- AI prompt documentation.
- Final demonstration video.

## 15. Success Criteria

Servio will be considered a successful MVP when:

- Customers can register and log in.
- Services load from PostgreSQL through the backend.
- Customers can create bookings.
- Booking information is saved in PostgreSQL.
- Customers can view and cancel eligible bookings.
- Administrators can manage booking requests.
- Unauthorized users cannot access administrator APIs.
- Booking history records status changes.
- The Android APK installs and communicates with the deployed backend.