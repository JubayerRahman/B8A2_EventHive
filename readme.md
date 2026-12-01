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

## 🎯 Project Goal

EventHive aims to provide a structured and reliable backend foundation for event management and ticket booking, making event organization and attendee booking simpler and more efficient.