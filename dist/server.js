
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/server.ts
import "dotenv/config";

// src/app.ts
import express from "express";

// src/Config/db/db.ts
import { Pool } from "pg";
import "dotenv/config";
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is missing!");
}
var pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
var initDB = async () => {
  try {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS Users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR NOT NULL DEFAULT 'attendee',
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            )
            `);
    await pool.query(`
                CREATE TABLE IF NOT EXISTS Events (
                id	SERIAL PRIMARY KEY, 
                title VARCHAR(255) NOT NULL, 
                description VARCHAR(255) NOT NULL,
                category VARCHAR(255) NOT NULL,
                date TIMESTAMP NOT NULL,
                location VARCHAR(255) NOT NULL,
                total_seats INT NOT NULL CHECK (total_seats > 0),
                available_seats INT NOT NULL CHECK (available_seats >= 0),
                price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
                organizer_id INT NOT NULL REFERENCES Users(id) ON DELETE CASCADE,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            ) 
            `);
    await pool.query(`
                CREATE TABLE IF NOT EXISTS Bookings (
                id	SERIAL PRIMARY KEY, 
                event_id INT NOT NULL REFERENCES Events(id) ON DELETE CASCADE,
                attendee_id	INT NOT NULL REFERENCES Users(id),
                tickets_booked INT NOT NULL CHECK (tickets_booked >0),
                total_price	NUMERIC(10, 2) NOT NULL CHECK (total_price >0),
                status	VARCHAR(255) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            ) 
            `);
    console.log("Eventhive connected successfully with DB");
  } catch (error) {
    console.log(error);
  }
};

// src/Module/Users/users.route.ts
import { Router } from "express";

// src/Module/Users/user.service.ts
import bcrypt from "bcrypt";

// src/Module/Users/users.validation.ts
import { z } from "zod";
var UserValidation = z.object({
  name: z.string().trim().min(1, "Name is requaired"),
  email: z.string().trim().toLowerCase().pipe(z.email("please provide a valid email")),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["attendee", "organizer"]).default("attendee")
});
var LoginUserValidation = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("please provide a valid email")),
  password: z.string().min(1, "Password is required")
});

// src/Module/Users/user.repository.ts
var filterbyEmail = async (email) => {
  const result = await pool.query(`SELECT  id, name, email, password, role FROM Users WHERE email = $1`, [email]);
  return result;
};
var Createusers = async (name, email, hashPassword, role) => {
  const result = await pool.query(`
        INSERT INTO Users (name, email, password, role) VALUEs ($1, $2, $3, $4)  RETURNING id, name, email, role, created_at, updated_at
        `, [name, email, hashPassword, role]);
  return result;
};
var userRepository = {
  filterbyEmail,
  Createusers
};

// src/utils/AppError.ts
var AppError = class extends Error {
  statusCode;
  errors;
  constructor(message, statuscode, errors) {
    super(message);
    this.statusCode = statuscode;
    this.errors = errors;
  }
};
var AppError_default = AppError;

// src/Module/Users/user.service.ts
import jwt from "jsonwebtoken";
var registerUsers = async (req) => {
  const validatedData = UserValidation.safeParse(req.body);
  if (!validatedData.success) {
    const errors = validatedData.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message
    }));
    throw new AppError_default("Validation Error", 400, errors);
  }
  const { name, email, password, role } = validatedData.data;
  const emailVerification = await userRepository.filterbyEmail(email);
  if (emailVerification.rowCount !== 0) {
    throw new AppError_default("Email already exists", 409);
  }
  const hashPassword = await bcrypt.hash(password, 10);
  return userRepository.Createusers(name, email, hashPassword, role ?? "attendee");
};
var loginUser = async (req) => {
  const validateData = LoginUserValidation.safeParse(req.body);
  const { password } = req.body;
  if (!validateData.success) {
    const errors = validateData.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message
    }));
    throw new AppError_default("Validation Error", 400, errors);
  }
  const user = await userRepository.filterbyEmail(validateData.data.email);
  if (user.rowCount === 0) {
    throw new AppError_default("invalid email or password", 401);
  }
  const passCompare = await bcrypt.compare(password, user.rows[0].password);
  if (!passCompare) {
    throw new AppError_default("invalid email or password", 401);
  }
  const token = jwt.sign(
    { id: user.rows[0].id, role: user.rows[0].role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
  return {
    token,
    user: { id: user.rows[0].id, name: user.rows[0].name, email: user.rows[0].email, role: user.rows[0].role }
  };
};
var userService = {
  registerUsers,
  loginUser
};

// src/Module/Users/User.controller.ts
var userSignUpCOntroll = async (req, res) => {
  const result = await userService.registerUsers(req);
  res.status(201).json({
    "success": true,
    "message": "User registered successfully",
    "data": result.rows[0]
  });
};
var userLoginCOntroll = async (req, res) => {
  const result = await userService.loginUser(req);
  res.status(200).json({
    "success": true,
    "message": "Login successful",
    "data": result
  });
};
var userControll = {
  userSignUpCOntroll,
  userLoginCOntroll
};

// src/middlewares/auth.middleware.ts
import jwt2 from "jsonwebtoken";
var authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    throw new AppError_default("missing / invalid token", 401);
  }
  try {
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : header.trim();
    const decodeToken = jwt2.verify(token, process.env.JWT_SECRET);
    req.user = { id: decodeToken.id, role: decodeToken.role };
  } catch (error) {
    throw new AppError_default("missing / invalid token", 401);
  }
  next();
};
var authorize = (...role) => (req, res, next) => {
  if (!req.user || !role.includes(req.user.role)) {
    throw new AppError_default("caller is not an organizer", 403);
  }
  next();
};

// src/Module/Users/users.route.ts
var route = Router();
route.post("/signup", userControll.userSignUpCOntroll);
route.post("/login", userControll.userLoginCOntroll);
var UserRouter = route;

// src/app.ts
import cors from "cors";

// src/middlewares/errorMiddleware.ts
var errorMiddleware = (error, req, res, next) => {
  if (error instanceof AppError_default) {
    return res.status(error.statusCode).json({
      "success": false,
      "message": error.message,
      ...error.errors ? { errors: error.errors } : {}
    });
  }
  return res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
};
var errorMiddleware_default = errorMiddleware;

// src/Module/Events/events.route.ts
import { Router as Router2 } from "express";

// src/Module/Events/events.validation.ts
import { z as z2 } from "zod";
var eventvalidation = z2.object({
  title: z2.string().trim().min(1, "A title is required"),
  description: z2.string().trim().min(1, "A description is required"),
  category: z2.string().trim().min(1, "A catagory is required"),
  date: z2.string().refine((D) => !isNaN(Date.parse(D)), "A valid Date is required"),
  location: z2.string().trim().min(1, "A location is required"),
  total_seats: z2.number("Must be a number").int("must be a full number").min(1, "Must be at list 1"),
  price: z2.number("must be a number").min(0, "must be 0 or grater then it")
});
var updatedEventvalidation = z2.object({
  title: z2.string().trim().min(1, "A title is required"),
  description: z2.string().trim().min(1, "A description is required"),
  category: z2.string().trim().min(1, "A catagory is required"),
  date: z2.string().refine((D) => !isNaN(Date.parse(D)), "A valid Date is required"),
  location: z2.string().trim().min(1, "A location is required"),
  total_seats: z2.number("Must be a number").int("must be a full number").min(1, "Must be at list 1"),
  price: z2.number("must be a number").min(0, "must be 0 or grater then it")
}).partial().refine(
  (data) => Object.values(data).some((val) => val !== void 0),
  { message: "At least one field must be provided to update" }
);

// src/Module/Events/events.repository.ts
var getAllEvents = async (search) => {
  const searchPattern = search ? `%${search}%` : null;
  const result = await pool.query(`
        SELECT * FROM Events
        WHERE ($1:: TEXT IS NULL OR title ILIKE $1 OR description ILIKE $1)
        ORDER BY created_at DESC
        `, [searchPattern]);
  return result;
};
var getSingleEvents = async (id) => {
  if (!Number.isFinite(id) || id <= 0 || id > 2147483647) {
    throw new AppError_default("invalid id", 400);
  }
  const event = await pool.query(`
        SELECT * FROM Events
        WHERE id= $1`, [id]);
  if (event.rowCount === 0) {
    throw new AppError_default("event not found", 404);
  }
  const userID = event.rows[0].organizer_id;
  const user = await pool.query(`
        SELECT id, name, email FROM Users WHERE ID = $1
        `, [userID]);
  const result = {
    id: event.rows[0].id,
    title: event.rows[0].title,
    description: event.rows[0].description,
    category: event.rows[0].category,
    date: event.rows[0].date,
    location: event.rows[0].location,
    total_seats: event.rows[0].total_seats,
    available_seats: event.rows[0].available_seats,
    price: event.rows[0].price,
    organizer_id: event.rows[0].organizer_id,
    organizer: user.rows[0],
    created_at: event.rows[0].created_at,
    updated_at: event.rows[0].updated_at
  };
  return result;
};
var createEvent = async (event) => {
  const result = await pool.query(`
        INSERT INTO Events (
        title, description, category, date, location, total_seats, available_seats, price,organizer_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
        `, [event.title, event.description, event.category, event.date, event.location, event.total_seats, event.total_seats, event.price, event.organizer_id]);
  return result;
};
var UpdaeteAEventInDB = async (req) => {
  const id = Number(req.params.id);
  const userId = Number(req.user?.id);
  if (!Number.isFinite(id) || id <= 0 || id > 2147483647) {
    throw new AppError_default("invalid id", 400);
  }
  const event = await pool.query(`
        SELECT * FROM Events
        WHERE id= $1`, [id]);
  if (event.rowCount === 0) {
    throw new AppError_default("event not found", 404);
  }
  if (userId !== event.rows[0].organizer_id) {
    throw new AppError_default("not the owner", 403);
  }
  const getSoldTickets = async (id2) => {
    const result2 = await pool.query(`
        SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
        FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
        `, [id2]);
    return result2.rows[0].sold;
  };
  const validateData = updatedEventvalidation.safeParse(req.body);
  if (!validateData.success) {
    const errors = validateData.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message
    }));
    throw new AppError_default("Validation Error", 400, errors);
  }
  const UpdateData = validateData.data;
  let availabel_seat = null;
  if (UpdateData.total_seats !== void 0) {
    const soldTickets = await getSoldTickets(id);
    availabel_seat = Number(UpdateData.total_seats) - soldTickets;
    if (availabel_seat < 0) {
      throw new AppError_default("total_seats cannot be lower than tickets already sold", 400);
    }
  }
  const result = await pool.query(`
        UPDATE Events
        SET
        title = COALESCE($1, title ),
        description = COALESCE($2, description ),
        category = COALESCE($3, category ),
        date = COALESCE($4, date ),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats ),
        available_seats = COALESCE($7, available_seats),
        price = COALESCE($8, price),
        updated_at = NOW()
        WHERE id = $9 RETURNING *
        `, [UpdateData.title ?? null, UpdateData.description ?? null, UpdateData.category ?? null, UpdateData.date ?? null, UpdateData.location ?? null, UpdateData.total_seats ?? null, availabel_seat ?? null, UpdateData.price ?? null, id]);
  return result;
};
var deleteAEventInDB = async (req) => {
  const id = Number(req.params.id);
  const userId = Number(req.user?.id);
  console.log(id, typeof id);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
    throw new AppError_default("invalid id", 400);
  }
  const event = await pool.query(`
        SELECT * FROM Events
        WHERE id= $1`, [id]);
  if (event.rowCount === 0) {
    throw new AppError_default("event not found", 404);
  }
  if (userId !== event.rows[0].organizer_id) {
    throw new AppError_default("not the owner", 403);
  }
  const isConfirmed = await pool.query(`
        SELECT * FROM Bookings WHERE event_id = $1 AND status = 'confirmed'
        `, [id]);
  if (isConfirmed.rowCount !== 0) {
    throw new AppError_default("event has confirmed bookings", 400);
  }
  const result = await pool.query(`DELETE FROM Events WHERE id= $1`, [id]);
  return result;
};
var eventRepository = {
  createEvent,
  getAllEvents,
  getSingleEvents,
  UpdaeteAEventInDB,
  deleteAEventInDB
};

// src/Module/Events/events.service.ts
var eventRetriveService = async (req) => {
  const search = typeof req.query.search === "string" ? req.query.search : void 0;
  const result = await eventRepository.getAllEvents(search);
  return result;
};
var SingleEventRetriveService = async (req) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id || id <= 0 || id > 2147483647)) {
    throw new AppError_default("invalid id", 400);
  }
  const result = await eventRepository.getSingleEvents(id);
  return result;
};
var eventCreateService = async (req) => {
  const validateData = await eventvalidation.safeParse(req.body);
  if (!validateData.success) {
    const errors = validateData.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message
    }));
    throw new AppError_default("Validation Error", 400, errors);
  }
  const fullDdata = { ...validateData.data, organizer_id: req.user?.id };
  console.log(fullDdata);
  return eventRepository.createEvent(fullDdata);
};
var updateEventService = async (req) => {
  const result = await eventRepository.UpdaeteAEventInDB(req);
  return result;
};
var DeleteEventService = async (req) => {
  const result = await eventRepository.deleteAEventInDB(req);
  return result;
};
var eventservices = {
  eventCreateService,
  eventRetriveService,
  SingleEventRetriveService,
  updateEventService,
  DeleteEventService
};

// src/Module/Events/events.controller.ts
var eventCreate = async (req, res) => {
  const result = await eventservices.eventCreateService(req);
  res.status(201).json({
    "success": true,
    "message": "Event created successfully",
    "data": result.rows[0]
  });
};
var getAllEventsControll = async (req, res) => {
  const result = await eventservices.eventRetriveService(req);
  res.status(200).json({
    "success": true,
    "message": "Events retrieved successfully",
    "data": result.rows
  });
};
var getSingleEventsControll = async (req, res) => {
  const result = await eventservices.SingleEventRetriveService(req);
  res.status(200).json({
    "success": true,
    "message": "Event retrieved successfully",
    "data": result
  });
};
var updateEvent = async (req, res) => {
  const result = await eventservices.updateEventService(req);
  res.status(200).json({
    "success": true,
    "message": "Event updated successfully",
    "data": result.rows[0]
  });
};
var deleteEvent = async (req, res) => {
  const result = await eventservices.DeleteEventService(req);
  res.status(200).json({
    "success": true,
    "message": "Event deleted successfully",
    "data": result.rows[0] || null
  });
};
var eventController = {
  eventCreate,
  getAllEventsControll,
  getSingleEventsControll,
  updateEvent,
  deleteEvent
};

// src/Module/Events/events.route.ts
var route2 = Router2();
route2.get("/", eventController.getAllEventsControll);
route2.get("/:id", eventController.getSingleEventsControll);
route2.post("/", authenticate, authorize("organizer"), eventController.eventCreate);
route2.patch("/:id", authenticate, authorize("organizer"), eventController.updateEvent);
route2.delete("/:id", authenticate, authorize("organizer"), eventController.deleteEvent);
var eventRouter = route2;

// src/Module/Booking/Booking.route.ts
import { Router as Router3 } from "express";

// src/Module/Booking/booking.repository.ts
var singleEvent = async (id) => {
  const result = await pool.query(`SELECT * FROM Events WHERE id= $1 ORDER BY created_at DESC`, [id]);
  return result.rows[0];
};
var singleBooking = async (id) => {
  const result = await pool.query(`SELECT b.*, e.date AS event_date
         FROM bookings b
         JOIN events e ON e.id = b.event_id
         WHERE b.id = $1`, [id]);
  return result.rows[0];
};
var MakeAbookingInDB = async (data) => {
  const { event_id, attendee_id, tickets_booked, total_price, status } = data;
  const result = await pool.query(`
        INSERT INTO Bookings (event_id,attendee_id, tickets_booked, total_price, status) VALUES ($1,$2,$3,$4,$5) RETURNING *
        `, [event_id, attendee_id, tickets_booked, total_price, status]);
  const UpdateEventsSeats = await pool.query(`
            UPDATE Events 
            SET
            available_seats = available_seats -  $1 , updated_at = NOW()
            where id = $2 RETURNING id, available_seats
            `, [tickets_booked, event_id]);
  if (result.rowCount !== 0) {
    UpdateEventsSeats;
  }
  return result;
};
var FeathBookingsFromDB = async (userId) => {
  const bookinList = await pool.query(`
        SELECT * FROM Bookings WHERE attendee_id = $1 ORDER BY created_at DESC, id DESC
        `, [userId]);
  const eventIds = [...new Set(bookinList.rows.map((b) => b.event_id))];
  const eventList = await pool.query(`
        SELECT id, title, date, location FROM Events WHERE id = ANY($1::INT[]) ORDER BY created_at DESC
        `, [eventIds]);
  const eventMap = new Map(eventList.rows.map((e) => [e.id, e]));
  const result = bookinList.rows.map((b) => ({
    id: b.id,
    event: eventMap.get(b.event_id),
    tickets_booked: b.tickets_booked,
    total_price: b.total_price,
    status: b.status,
    created_at: b.created_at
  }));
  return result;
};
var cancalAbookingInDB = async (id) => {
  const result = await pool.query(`
        UPDATE Bookings 
        SET status = 'cancelled', updated_at = NOW() WHERE id= $1 RETURNING *
        `, [id]);
  if (result.rowCount !== 0) {
    const reseetTheSeatNumbers = await pool.query(`
            UPDATE Events
            SET available_seats = available_seats +  $1 , updated_at = NOW()
            WHERE id =$2
            `, [result.rows[0].tickets_booked, result.rows[0].event_id]);
    reseetTheSeatNumbers;
  }
  return result.rows[0];
};
var BookingRepsitory = {
  singleEvent,
  singleBooking,
  MakeAbookingInDB,
  FeathBookingsFromDB,
  cancalAbookingInDB
};

// src/Module/Booking/booking.service.ts
var makeA_Booking_Service = async (req) => {
  const { event_id, tickets_booked } = req.body;
  const user_id = Number(req.user?.id);
  if (!Number.isFinite(event_id) || event_id <= 0 || event_id > 2147483647) {
    throw new AppError_default("invalid id", 400);
  }
  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    throw new AppError_default("invalid ticket ammount", 400);
  }
  const eventResut = await BookingRepsitory.singleEvent(event_id);
  if (!eventResut) {
    throw new AppError_default("Not Found", 404);
  }
  if (eventResut.organizer_id === user_id) {
    throw new AppError_default("organizers cannot book their own events", 403);
  }
  if (new Date(eventResut.date).getTime() < Date.now()) {
    throw new AppError_default("event date has already passed", 400);
  }
  if (eventResut.available_seats < tickets_booked) {
    throw new AppError_default("Sold Out / Insufficient seats", 400);
  }
  const bookingData = {
    "event_id": eventResut.id,
    "attendee_id": user_id,
    "tickets_booked": tickets_booked,
    "total_price": Number((Number(eventResut.price) * tickets_booked).toFixed(2)),
    "status": "confirmed"
  };
  const result = await BookingRepsitory.MakeAbookingInDB(bookingData);
  return result;
};
var seeBookings = async (req) => {
  const user_id = Number(req.user?.id);
  const result = await BookingRepsitory.FeathBookingsFromDB(user_id);
  return result;
};
var cencalBookings = async (req) => {
  const id = Number(req.params.id);
  const user_id = Number(req.user?.id);
  if (!Number.isFinite(id || id <= 0 || id > 2147483647)) {
    throw new AppError_default("invalid id", 400);
  }
  const bookingList = await BookingRepsitory.singleBooking(id);
  if (!bookingList) {
    throw new AppError_default("Not found", 404);
  }
  if (bookingList.attendee_id !== user_id) {
    throw new AppError_default("Forbidden", 403);
  }
  if (bookingList.status === "cancelled") {
    throw new AppError_default("Conflict", 409);
  }
  if (new Date(bookingList.event_date).getTime() < Date.now()) {
    throw new AppError_default("a booking cannot be cancelled after the event has started", 400);
  }
  const result = await BookingRepsitory.cancalAbookingInDB(id);
  return result;
};
var bookingServices = {
  makeA_Booking_Service,
  seeBookings,
  cencalBookings
};

// src/Module/Booking/Booking.controller.ts
var makeAbookingController = async (req, res) => {
  const result = await bookingServices.makeA_Booking_Service(req);
  res.status(201).json({
    "success": true,
    "message": "Tickets booked successfully",
    "data": result.rows[0]
  });
};
var collcectBookingHistoryController = async (req, res) => {
  const result = await bookingServices.seeBookings(req);
  res.status(200).json({
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": result
  });
};
var bookingCalcalController = async (req, res) => {
  const result = await bookingServices.cencalBookings(req);
  res.status(200).json({
    "success": true,
    "message": "Booking cancelled successfully",
    "data": result
  });
};
var bookingController = {
  makeAbookingController,
  collcectBookingHistoryController,
  bookingCalcalController
};

// src/Module/Booking/Booking.route.ts
var router = Router3();
router.get("/", authenticate, bookingController.collcectBookingHistoryController);
router.post("/", authenticate, bookingController.makeAbookingController);
router.patch("/:id/cancel", authenticate, bookingController.bookingCalcalController);
var bookingRouter = router;

// src/app.ts
var app = express();
app.use(express.json());
app.use(cors());
initDB();
app.get("/", (req, res) => {
  res.send("Hello to eventhive assignment!");
});
app.use("/api/v1/auth", UserRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);
app.use(errorMiddleware_default);

// src/server.ts
var port = process.env.PORT;
console.log(port);
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
//# sourceMappingURL=server.js.map