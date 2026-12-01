# EventHive 🐝

**EventHive** is an event management and ticket booking backend built to simplify how organizers manage events and how attendees discover and book tickets.

The core purpose of this project is to provide a reliable backend system where organizers can create and manage events, while attendees can book tickets with automatic seat and price calculations.

The entire system is designed around these two primary roles, with features that ensure secure authentication, proper data validation, and efficient database operations.

## ✨ Key Features

1. **User Registration** – Allows users to create accounts with the required information.
2. **Password Hashing** – Securely hashes passwords before storing them in the database.
3. **Unique Email Validation** – Prevents multiple accounts from being registered with the same email address.
4. **User Authentication** – Provides secure login functionality.
5. **Access Token Generation** – Generates JWT access tokens for authenticated users.
6. **Role-Based Authorization** – Restricts access to specific resources based on user roles, such as organizers and attendees.
7. **Data Validation** – Validates incoming requests to maintain data integrity.
8. **Error Handling** – Provides meaningful responses and centralized error handling.
9. **Smart Database Operations** – Implements structured database queries and handles related operations efficiently.
10. **Automatic Price & Seat Calculation** – Automatically calculates booking costs and updates available seats based on ticket reservations.

##  🌐  Vercel live link

### [Live Link click here](https://eventhivebyohee-jubayerrahmans-projects.vercel.app)


## ✨ API Endpoints:


Base URL: `/api/v1`

| # | Method | Endpoint | Access | Description |
|---|---|---|---|---|
| 1 | `POST` | `/auth/signup` | Public | Register a new user (attendee or organizer). |
| 2 | `POST` | `/auth/login` | Public | Authenticate user and generate JWT access token. |
| 3 | `POST` | `/events` | Organizer | Create a new event. |
| 4 | `GET` | `/events` | Public | Retrieve all events or search events by title and description. |
| 5 | `GET` | `/events/:id` | Public | Retrieve event details, including organizer information. |
| 6 | `PATCH` | `/events/:id` | Event Owner | Update an existing event. |
| 7 | `DELETE` | `/events/:id` | Event Owner | Delete an event if it has no confirmed bookings. |
| 8 | `POST` | `/bookings` | Authenticated | Book event tickets with automatic price and seat calculations. |
| 9 | `GET` | `/bookings` | Authenticated | Retrieve the authenticated user's booking history. |
| 10 | `PATCH` | `/bookings/:id/cancel` | Booking Owner | Cancel a booking and restore available seats. |

### Access Control

- **Public:** No authentication required.
- **Organizer:** Authenticated users with the `organizer` role.
- **Authenticated:** Any authenticated user.
- **Event Owner:** Only the organizer who created the event.
- **Booking Owner:** Only the user who made the booking.

## How to isntall:

1. Just clone the project in your local device with **Git clone** and the repo link.
2. then in the terminal of the same folder hit **npm i** 
3. add the **.env.example** files veriable into **.env** file 
4. now hit **npm run dev** the project will run on your local server.

# [Interview Videos](https://drive.google.com/drive/folders/1x415mgxp5k3oeBqXpT2uL4v6Kqg7aVgW)