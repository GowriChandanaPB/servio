# SERVIO
## User Stories and Acceptance Criteria

## 1. Customer User Stories

| ID | User Story | Priority |
|---|---|---|
| C01 | As a customer, I want to register an account so that I can access Servio. | High |
| C02 | As a customer, I want to log in securely so that I can access my account. | High |
| C03 | As a customer, I want to browse service categories so that I can find the service I need. | High |
| C04 | As a customer, I want to view service descriptions and prices so that I can make informed decisions. | High |
| C05 | As a customer, I want to select a booking date and time so that I can schedule a service. | High |
| C06 | As a customer, I want to submit a booking request so that I can request a service. | High |
| C07 | As a customer, I want to view my bookings so that I can manage my appointments. | High |
| C08 | As a customer, I want to track booking statuses so that I know the progress of my requests. | High |
| C09 | As a customer, I want to cancel eligible bookings so that I can manage schedule changes. | High |
| C10 | As a customer, I want to view and update my profile so that my information remains accurate. | Medium |

## 2. Administrator User Stories

| ID | User Story | Priority |
|---|---|---|
| A01 | As an administrator, I want to log in securely so that I can access the admin interface. | High |
| A02 | As an administrator, I want to view all bookings so that I can manage service requests. | High |
| A03 | As an administrator, I want to view customer details so that I can identify booking owners. | High |
| A04 | As an administrator, I want to approve pending bookings so that I can confirm service appointments. | High |
| A05 | As an administrator, I want to reject pending bookings so that I can decline requests when necessary. | High |
| A06 | As an administrator, I want to update confirmed bookings to completed so that I can maintain accurate booking records. | High |
| A07 | As an administrator, I want to view booking statistics so that I can monitor business activity. | Medium |

## 3. Acceptance Criteria

### C01 — Customer Registration
- Customer must provide a name, valid email, password and required registration details.
- Email must be unique.
- Password must be securely hashed.
- Successful registration creates a customer account.
- Invalid input must return appropriate validation errors.

### C02 — Customer Login
- Customer must provide valid login credentials.
- Backend must verify the password.
- Successful login returns an authentication token.
- Invalid credentials must return an appropriate error.
- Customer must not receive administrator permissions.

### C03 — Browse Services
- Customer can view available service categories.
- Services must be retrieved from the backend.
- Only active services should be displayed.
- An appropriate empty state should appear when no services are available.

### C04 — View Service Details
- Customer can view the selected service name.
- Service description and price must be displayed.
- Invalid service IDs must return a not-found response.

### C05 — Select Booking Date and Time
- Customer must select a valid service date.
- Customer must select an available time slot.
- Past dates must not be accepted.
- Required fields must be validated.

### C06 — Create Booking
- Customer must be authenticated.
- Selected service must exist and be active.
- Booking date and time must be valid.
- Backend must validate the incoming request.
- Booking must be stored in PostgreSQL.
- Initial booking status must be Pending.
- Booking creation must be recorded in the booking history.

### C07 — View My Bookings
- Customer can view their bookings.
- Current and previous bookings must be accessible.
- Booking information must include service name, date, time and status.
- Customers must only see their own bookings.

### C08 — Track Booking Status
- Customer can view the current booking status.
- Status must reflect the latest database value.
- Status changes must be recorded in booking history.

### C09 — Cancel Booking
- Customer must be authenticated.
- Booking must belong to the logged-in customer.
- Only Pending or Confirmed bookings can be cancelled.
- Completed, Rejected and already Cancelled bookings cannot be cancelled.
- Successful cancellation must update the booking status.
- The status change must be recorded in booking history.

### C10 — Manage Profile
- Customer can view their profile information.
- Customer can update their name and phone number.
- Email and role must not be changed through the normal profile update operation without separate authorization.
- Invalid input must be rejected.

### A01 — Administrator Login
- Administrator must provide valid credentials.
- Backend must verify the administrator role.
- Successful login returns an authentication token.
- Customer accounts must not access administrator functionality.

### A02 — View All Bookings
- Only authenticated administrators can access the endpoint.
- Administrator can view bookings across customers.
- Booking details must include customer and service information.
- Results should support pagination.

### A03 — View Customer Details
- Administrator can view customer details associated with a booking.
- Customer information must be retrieved using valid relationships.
- Unauthorized users must be denied access.

### A04 — Approve Booking
- Only administrators can approve bookings.
- Booking must exist.
- Current status must be Pending.
- New status must become Confirmed.
- Status change must be recorded in booking history.

### A05 — Reject Booking
- Only administrators can reject bookings.
- Booking must exist.
- Current status must be Pending.
- New status must become Rejected.
- Status change must be recorded in booking history.

### A06 — Complete Booking
- Only administrators can mark a booking as completed.
- Current status must be Confirmed.
- New status must become Completed.
- Status change must be recorded in booking history.

### A07 — Booking Statistics
- Only administrators can access the dashboard statistics.
- Dashboard must display total bookings.
- Dashboard must display pending bookings.
- Dashboard must display confirmed bookings.
- Dashboard must display rejected bookings.
- Dashboard must display completed bookings.
- Statistics must be calculated from database records.

## 4. Booking Status Transition Rules

| Current Status | Allowed Next Status | Performed By |
|---|---|---|
| Pending | Confirmed | Admin |
| Pending | Rejected | Admin |
| Pending | Cancelled | Customer |
| Confirmed | Completed | Admin |
| Confirmed | Cancelled | Customer |
| Rejected | None | Neither |
| Completed | None | Neither |
| Cancelled | None | Neither |

Invalid status transitions must be rejected by the backend.

## 5. Definition of Done

A user story is considered complete when:

- Required functionality is implemented.
- Input validation is working.
- Correct user permissions are enforced.
- Database operations are successful.
- API responses are correct.
- Relevant success and error scenarios are tested.
- Documentation is updated.