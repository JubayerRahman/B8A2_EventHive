import express from 'express';
import { initDB } from './Config/db/db';
import { UserRouter } from './Module/Users/users.route';
import cors from "cors"
import errorMiddleware from './middlewares/errorMiddleware';
import { eventRouter } from './Module/Events/events.route';
import { bookingRouter } from './Module/Booking/Booking.route';


export const app = express();
app.use(express.json())
app.use(cors())

initDB()

app.get('/', (req, res) => {
  res.send('Hello to eventhive assignment!');
});

// usefull routes

app.use("/api/v1/auth", UserRouter)
app.use("/api/v1/events", eventRouter)
app.use("/api/v1/bookings", bookingRouter)

// error middleware

app.use(errorMiddleware)