import type { Request } from "express";
import { BookingRepsitory, type NbookingData } from "./booking.repository";
import AppError from "../../utils/AppError";

const makeA_Booking_Service = async (req: Request) => {

    const { event_id, tickets_booked } = req.body
    const user_id = Number(req.user?.id)

    if (!Number.isFinite(event_id) || event_id <= 0 || event_id > 2147483647) {
        throw new AppError("invalid id", 400);
    }

    if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
        throw new AppError("invalid ticket ammount", 400);
    }

    const eventResut = await BookingRepsitory.singleEvent(event_id as number)

    if (!eventResut) {
        throw new AppError("Not Found", 404)
    }

    if (eventResut.organizer_id === user_id) {
        throw new AppError("organizers cannot book their own events", 403)
    }
    if (new Date(eventResut.date).getTime() < Date.now()) {
        throw new AppError("event date has already passed", 400)
    }

    if (eventResut.available_seats < tickets_booked) {
        throw new AppError("Sold Out / Insufficient seats", 400)
    }

    const bookingData: NbookingData = {
        "event_id": eventResut.id,
        "attendee_id": user_id,
        "tickets_booked": tickets_booked,
        "total_price": Number((Number(eventResut.price) * tickets_booked).toFixed(2)),
        "status": "confirmed",
    }

    const result = await BookingRepsitory.MakeAbookingInDB(bookingData)

    return result

}

const seeBookings = async (req: Request) => {
    const user_id = Number(req.user?.id)

    const result = await BookingRepsitory.FeathBookingsFromDB(user_id)
    return result
}

const cencalBookings = async (req: Request) => {
    const id = Number(req.params.id)
    const user_id = Number(req.user?.id)

    if (!Number.isFinite(id || id <= 0 || id > 2147483647)) {
        throw new AppError("invalid id", 400);
    }


    const bookingList = await BookingRepsitory.singleBooking(id)


    if (!bookingList) {
        throw new AppError("Not found", 404)
    }

    if (bookingList.attendee_id !== user_id) {
        throw new AppError("Forbidden", 403)
    }
    if (bookingList.status === "cancelled") {
        throw new AppError("Conflict", 409)
    }
    if (new Date(bookingList.event_date).getTime() < Date.now()) {
        throw new AppError("a booking cannot be cancelled after the event has started", 400)
    }


    const result = await BookingRepsitory.cancalAbookingInDB(id)

    return result

}

export const bookingServices = {
    makeA_Booking_Service,
    seeBookings,
    cencalBookings
}