# EventHive API Test Report

- Base URL: http://localhost:3000/api/v1
- Run at: 2026-11-30T16:07:18.879Z
- Tests: 88/91 passed, 3 failed, 15 with warnings
- Individual checks: 426

## Per-endpoint summary

| Endpoint | Passed | Failed |
|---|---|---|
| 1. POST /auth/signup | 10 | 0 |
| 2. POST /auth/login | 6 | 0 |
| 3. POST /events | 15 | 0 |
| 4. GET /events | 6 | 0 |
| 5. GET /events/:id | 5 | 0 |
| 6. PATCH /events/:id | 14 | 0 |
| 7. DELETE /events/:id | 7 | 1 |
| 8. POST /bookings | 11 | 0 |
| 9. GET /bookings | 5 | 0 |
| 10. PATCH /bookings/:id/cancel | 7 | 2 |
| Global | 2 | 0 |

## Failures (3)

### [10. PATCH /bookings/:id/cancel] concurrent double-cancel restores seats only once
- FAIL: exactly one 200 -- expected 1, got 3
- FAIL: others are 409 -- expected 2, got 0
- FAIL: seats back to 10 (not 13) -- expected 10, got 16
  - last call: `PATCH /bookings/305/cancel` -> 200 {"success":true,"message":"Booking cancelled successfully","data":{"id":305,"event_id":409,"attendee_id":180,"tickets_booked":3,"total_price":"150.00","status":"cancelled","created_at":"2026-11-30T10:07:15.144Z","updated_at":"2026-11-30T10:07:15.332Z"}}
  - last call: `PATCH /bookings/305/cancel` -> 200 {"success":true,"message":"Booking cancelled successfully","data":{"id":305,"event_id":409,"attendee_id":180,"tickets_booked":3,"total_price":"150.00","status":"cancelled","created_at":"2026-11-30T10:07:15.144Z","updated_at":"2026-11-30T10:07:15.329Z"}}
  - last call: `GET /events/409` -> 200 {"success":true,"message":"Event retrieved successfully","data":{"id":409,"title":"Cancel Restore 1796054815919","description":"Test description","category":"tech","date":"2026-12-30T10:07:02.207Z","location":"Dhaka Tech Hub","total_seats":10,"available_seats":16,"price":"50.00","organizer_id":177,"

### [7. DELETE /events/:id] event whose only booking is CANCELLED -> deleted (cascade)
- FAIL: HTTP status is 200 -- expected 200, got 500
- FAIL: cancelled booking removed with its event
  - last call: `PATCH /bookings/306/cancel` -> 200 {"success":true,"message":"Booking cancelled successfully","data":{"id":306,"event_id":411,"attendee_id":178,"tickets_booked":2,"total_price":"3000.00","status":"cancelled","created_at":"2026-11-30T10:07:17.185Z","updated_at":"2026-11-30T10:07:18.285Z"}}
  - last call: `DELETE /events/411` -> 500 {"success":false,"message":"Internal Server Error"}
  - last call: `GET /bookings` -> 200 {"success":true,"message":"Bookings retrieved successfully","data":[{"id":306,"event":{"id":411,"title":"Delete Cancelled 1796054815919","date":"2026-12-30T10:07:02.335Z","location":"Dhaka Tech Hub"},"tickets_booked":2,"total_price":"3000.00","status":"cancelled","created_at":"2026-11-30T10:07:17.18

### [10. PATCH /bookings/:id/cancel] cannot cancel after the event started -> 400 (waits ~25s)
- FAIL: HTTP status is 201 -- expected 201, got 400
- FAIL: seats NOT restored (still 9) -- expected 9, got 10
  - last call: `POST /bookings` -> 400 {"success":false,"message":"event date has already passed"}
  - last call: `PATCH /bookings/undefined/cancel` -> 400 {"success":false,"message":"invalid id"}
  - last call: `GET /events/413` -> 200 {"success":true,"message":"Event retrieved successfully","data":{"id":413,"title":"Soon Event 1796054815919","description":"Test description","category":"tech","date":"2026-11-30T10:07:27.464Z","location":"Dhaka Tech Hub","total_seats":10,"available_seats":10,"price":"10.00","organizer_id":177,"orga

## Warnings on passing tests (15)

### [1. POST /auth/signup] duplicate email with different letter case -> 409 (or 400)
- WARN: case-different email rejected (409/400) -- got 201
  - last call: `POST /auth/signup` -> 201 {"success":true,"message":"User registered successfully","data":{"id":182,"name":"Test org1","email":"ORG1.1796054815919@EVENTHIVE-TEST.COM","role":"organizer","created_at":"2026-11-30T10:06:59.857Z","updated_at":"2026-11-30T10:06:59.857Z"}}

### [1. POST /auth/signup] empty body -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /auth/signup` -> 400 {"success":false,"message":"Validation Error"}

### [1. POST /auth/signup] missing name -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /auth/signup` -> 400 {"success":false,"message":"Validation Error"}

### [1. POST /auth/signup] missing password -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /auth/signup` -> 400 {"success":false,"message":"Validation Error"}

### [1. POST /auth/signup] invalid email format -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /auth/signup` -> 400 {"success":false,"message":"Validation Error"}

### [1. POST /auth/signup] invalid role (admin) -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /auth/signup` -> 400 {"success":false,"message":"Validation Error"}

### [2. POST /auth/login] missing fields -> 400
- WARN: validation error has errors[] with {field, message}
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /auth/login` -> 400 {"success":false,"message":"Validation Error"}
  - last call: `POST /auth/login` -> 400 {"success":false,"message":"Validation Error"}

### [2. POST /auth/login] invalid email format -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /auth/login` -> 400 {"success":false,"message":"Validation Error"}

### [3. POST /events] total_seats 0 / negative -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /events` -> 400 {"success":false,"message":"Validation Error"}
  - last call: `POST /events` -> 400 {"success":false,"message":"Validation Error"}

### [3. POST /events] negative price -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /events` -> 400 {"success":false,"message":"Validation Error"}

### [3. POST /events] invalid date string -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /events` -> 400 {"success":false,"message":"Validation Error"}

### [3. POST /events] empty body -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /events` -> 400 {"success":false,"message":"Validation Error"}

### [6. PATCH /events/:id] empty body -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `PATCH /events/400` -> 400 {"success":false,"message":"Validation Error"}

### [8. POST /bookings] validation: tickets 0 / negative / decimal / missing fields -> 400
- WARN: validation error has errors[] with {field, message}
  - last call: `POST /bookings` -> 400 {"success":false,"message":"invalid ticket ammount"}
  - last call: `POST /bookings` -> 400 {"success":false,"message":"invalid id"}
  - last call: `POST /bookings` -> 400 {"success":false,"message":"invalid id"}

### [Global] malformed JSON body -> 400 (not 500)
- WARN: status is 400 -- got 500

## All tests

- PASS [1. POST /auth/signup] organizer signup -> 201 with exact shape
- PASS [1. POST /auth/signup] role omitted -> defaults to attendee
- PASS [1. POST /auth/signup] create remaining test users (org2, att2, att3)
- PASS [1. POST /auth/signup] duplicate email -> 409
- PASS [1. POST /auth/signup] duplicate email with different letter case -> 409 (or 400)
- PASS [1. POST /auth/signup] empty body -> 400
- PASS [1. POST /auth/signup] missing name -> 400
- PASS [1. POST /auth/signup] missing password -> 400
- PASS [1. POST /auth/signup] invalid email format -> 400
- PASS [1. POST /auth/signup] invalid role (admin) -> 400
- PASS [2. POST /auth/login] valid login -> 200 with token and exact user shape
- PASS [2. POST /auth/login] login all other test users
- PASS [2. POST /auth/login] wrong password -> 401
- PASS [2. POST /auth/login] unknown email -> 401 with the SAME message as wrong password
- PASS [2. POST /auth/login] missing fields -> 400
- PASS [2. POST /auth/login] invalid email format -> 400
- PASS [3. POST /events] organizer creates event -> 201 exact shape, available_seats = total_seats
- PASS [3. POST /events] Authorization header WITHOUT 'Bearer ' prefix is accepted
- PASS [3. POST /events] organizer_id / available_seats in body are ignored
- PASS [3. POST /events] free event (price 0) is allowed
- PASS [3. POST /events] attendee -> 403
- PASS [3. POST /events] no token -> 401
- PASS [3. POST /events] garbage token -> 401
- PASS [3. POST /events] 'Bearer' with no token -> 401
- PASS [3. POST /events] token signed with a different secret -> 401
- PASS [3. POST /events] missing required fields -> 400
- PASS [3. POST /events] total_seats 0 / negative -> 400
- PASS [3. POST /events] negative price -> 400
- PASS [3. POST /events] invalid date string -> 400
- PASS [3. POST /events] empty body -> 400
- PASS [3. POST /events] setup: more events (search target, booking target, seat-rule, price-calc, 1-seat, past, soon)
- PASS [4. GET /events] public list -> 200, array, exact item shape
- PASS [4. GET /events] ordered by created_at DESC (newest first)
- PASS [4. GET /events] search matches title, case-insensitive, partial
- PASS [4. GET /events] search matches description, case-insensitive
- PASS [4. GET /events] search with no match -> 200 and data: []
- PASS [4. GET /events] search term with SQL-ish chars does not crash (no 500)
- PASS [5. GET /events/:id] existing event -> 200 with organizer object
- PASS [5. GET /events/:id] non-numeric id -> 400
- PASS [5. GET /events/:id] negative / zero id -> 400
- PASS [5. GET /events/:id] huge id does not cause 500
- PASS [5. GET /events/:id] unknown id -> 404
- PASS [6. PATCH /events/:id] owner updates title + total_seats -> 200, seats recalculated
- PASS [6. PATCH /events/:id] partial update (only location) leaves other fields untouched
- PASS [6. PATCH /events/:id] other organizer -> 403
- PASS [6. PATCH /events/:id] attendee -> 403
- PASS [6. PATCH /events/:id] no token -> 401
- PASS [6. PATCH /events/:id] unknown event -> 404 (even for a different organizer)
- PASS [6. PATCH /events/:id] invalid id -> 400
- PASS [6. PATCH /events/:id] empty body -> 400
- PASS [6. PATCH /events/:id] invalid values -> 400
- PASS [6. PATCH /events/:id] unknown-only fields (e.g. organizer_id) do not count as an update -> 400
- PASS [8. POST /bookings] attendee books 2 tickets -> 201, exact shape, total_price calculated
- PASS [8. POST /bookings] organizer booking THEIR OWN event -> 403
- PASS [8. POST /bookings] organizer booking ANOTHER organizer's event -> 201
- PASS [8. POST /bookings] unknown event -> 404
- PASS [8. POST /bookings] insufficient seats -> 400 and seats unchanged
- PASS [8. POST /bookings] event date already passed -> 400
- PASS [8. POST /bookings] validation: tickets 0 / negative / decimal / missing fields -> 400
- PASS [8. POST /bookings] no token -> 401
- PASS [8. POST /bookings] decimal price math: 99.99 x 3 = "299.97"
- PASS [8. POST /bookings] booking exactly the remaining seats works, one more is sold out
- PASS [8. POST /bookings] CONCURRENCY: 3 users race for the last seat -> exactly one 201
- PASS [6. PATCH /events/:id] SEAT RULE: 50 seats, 10 sold, total_seats -> 60 gives available 50
- PASS [6. PATCH /events/:id] SEAT RULE: total_seats below sold tickets -> 400, nothing changes
- PASS [6. PATCH /events/:id] SEAT RULE: total_seats equal to sold -> 200 with available 0
- PASS [6. PATCH /events/:id] price change does not alter existing bookings' total_price
- PASS [9. GET /bookings] returns own bookings, newest first, exact nested shape
- PASS [9. GET /bookings] does NOT include other users' bookings
- PASS [9. GET /bookings] user with no bookings -> 200 and data: []
- PASS [9. GET /bookings] no token -> 401
- PASS [9. GET /bookings] garbage token -> 401
- PASS [10. PATCH /bookings/:id/cancel] setup + cancel own booking -> 200, status cancelled, seats restored
- PASS [10. PATCH /bookings/:id/cancel] cancelling again -> 409 and seats NOT restored twice
- PASS [10. PATCH /bookings/:id/cancel] someone else's booking -> 403 (and it stays confirmed)
- PASS [10. PATCH /bookings/:id/cancel] unknown booking -> 404
- PASS [10. PATCH /bookings/:id/cancel] invalid id -> 400
- PASS [10. PATCH /bookings/:id/cancel] no token -> 401
- PASS [10. PATCH /bookings/:id/cancel] an organizer can cancel their own booking -> 200
- FAIL [10. PATCH /bookings/:id/cancel] concurrent double-cancel restores seats only once
- PASS [7. DELETE /events/:id] no token -> 401
- PASS [7. DELETE /events/:id] other organizer -> 403
- PASS [7. DELETE /events/:id] attendee -> 403
- PASS [7. DELETE /events/:id] unknown event -> 404
- PASS [7. DELETE /events/:id] invalid id -> 400
- PASS [7. DELETE /events/:id] event WITH confirmed bookings -> 400 and event still exists
- PASS [7. DELETE /events/:id] event without bookings -> 200, data null, then 404
- FAIL [7. DELETE /events/:id] event whose only booking is CANCELLED -> deleted (cascade)
- FAIL [10. PATCH /bookings/:id/cancel] cannot cancel after the event started -> 400 (waits ~25s)
- PASS [Global] unknown route returns JSON-ish 404 (not 500 / HTML stack)
- PASS [Global] malformed JSON body -> 400 (not 500)
