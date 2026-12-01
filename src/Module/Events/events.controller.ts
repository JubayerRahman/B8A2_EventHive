import type { Request, Response } from "express";
import { eventservices } from "./events.service";

const eventCreate = async (req: Request, res: Response) => {

    const result = await eventservices.eventCreateService(req)
    
    res.status(201).json({
        "success": true,
        "message": "Event created successfully",
        "data": result.rows[0]
    })
}

const getAllEventsControll = async (req: Request, res: Response) => {

    const result = await eventservices.eventRetriveService(req)
    res.status(200).json({
        "success": true,
        "message": "Events retrieved successfully",
        "data": result.rows
    })
}
const getSingleEventsControll = async (req: Request, res: Response) => {

    const result = await eventservices.SingleEventRetriveService(req)
    res.status(200).json({
        "success": true,
        "message": "Event retrieved successfully",
        "data": result
    })
}
const updateEvent = async (req: Request, res: Response) => {

    const result = await eventservices.updateEventService(req)
    res.status(200).json({
        "success": true,
        "message": "Event updated successfully",
        "data": result.rows[0]
    })
}

const deleteEvent = async (req: Request, res: Response) => {

    const result = await eventservices.DeleteEventService(req)
    res.status(200).json({
        "success": true,
        "message": "Event deleted successfully",
        "data": result.rows[0] || null
    })
}

export const eventController = {
    eventCreate,
    getAllEventsControll,
    getSingleEventsControll,
    updateEvent,
    deleteEvent
}