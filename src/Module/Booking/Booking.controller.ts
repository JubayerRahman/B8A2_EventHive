import type { Request, Response } from "express";
import { bookingServices } from "./booking.service";

const makeAbookingController = async (req: Request, res: Response) => {
    const result = await bookingServices.makeA_Booking_Service(req)
    res.status(201).json({
        "success": true,
        "message": "Tickets booked successfully",
        "data": result.rows[0]
    })
}

const collcectBookingHistoryController = async (req: Request, res: Response) => {

    const result = await bookingServices.seeBookings(req)

    res.status(200).json({
        "success": true,
        "message": "Bookings retrieved successfully",
        "data": result
    })
}

const bookingCalcalController = async (req: Request, res: Response) => {

    const result = await bookingServices.cencalBookings(req)

    res.status(200).json({
        "success": true,
        "message": "Booking cancelled successfully",
        "data": result
    })
}

export const bookingController = {
    makeAbookingController,
    collcectBookingHistoryController,
    bookingCalcalController
}