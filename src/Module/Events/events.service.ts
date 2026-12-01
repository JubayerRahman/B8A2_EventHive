import type { Request } from "express";
import { eventRepository } from "./events.repository";
import { eventvalidation, updatedEventvalidation } from "./events.validation";
import AppError from "../../utils/AppError";

const eventRetriveService = async (req: Request) => {
    const search = typeof req.query.search === "string" ? req.query.search : undefined

    const result = await eventRepository.getAllEvents(search)

    return result
}

const SingleEventRetriveService = async (req: Request) => {
    const id = Number(req.params.id)

    if (!Number.isFinite(id || id <= 0 || id > 2147483647)) {
        throw new AppError("invalid id", 400);
    }


    const result = await eventRepository.getSingleEvents(id)

    return result
}

const eventCreateService = async (req: Request) => {


    interface Newevents {
        title: string,
        description: string,
        category: string,
        date: string,
        location: string,
        total_seats: number,
        price: number,
        organizer_id: number
    }

    const validateData = await eventvalidation.safeParse(req.body)

    if (!validateData.success) {
        const errors = validateData.error.issues.map((issue) => ({
            field: issue.path.join(".") || "body",
            message: issue.message,
        }));
        throw new AppError("Validation Error", 400, errors);
    }


    const fullDdata: Newevents = { ...validateData.data, organizer_id: req.user?.id as number }

    console.log(fullDdata);


    return eventRepository.createEvent(fullDdata)



}

const updateEventService = async (req: Request) => {


    const result = await eventRepository.UpdaeteAEventInDB(req)

    return result
}

const DeleteEventService = async (req: Request) => {


    const result = await eventRepository.deleteAEventInDB(req)

    return result
}

export const eventservices = {
    eventCreateService,
    eventRetriveService,
    SingleEventRetriveService,
    updateEventService,
    DeleteEventService
}