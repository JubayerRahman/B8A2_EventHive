import { number } from './../../../node_modules/zod/src/v4/core/regexes';
import { pool } from "../../Config/db/db";
import AppError from "../../utils/AppError";
import { updatedEventvalidation } from './events.validation';
import type { Request } from 'express';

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

const getAllEvents = async (search?: string) => {

    const searchPattern = search ? `%${search}%` : null

    const result = await pool.query(`
        SELECT * FROM Events
        WHERE ($1:: TEXT IS NULL OR title ILIKE $1 OR description ILIKE $1)
        ORDER BY created_at DESC
        `, [searchPattern])

    return result
}

const getSingleEvents = async (id: number) => {


    if (!Number.isFinite(id) || id <= 0 || id > 2147483647) {
        throw new AppError("invalid id", 400);
    }

    const event = await pool.query(`
        SELECT * FROM Events
        WHERE id= $1`, [id])

    if (event.rowCount === 0) {
        throw new AppError("event not found", 404)
    }

    const userID = event.rows[0].organizer_id
    const user = await pool.query(`
        SELECT id, name, email FROM Users WHERE ID = $1
        `, [userID])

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
        updated_at: event.rows[0].updated_at,

    }

    return result
}

const createEvent = async (event: Newevents) => {


    const result = await pool.query(`
        INSERT INTO Events (
        title, description, category, date, location, total_seats, available_seats, price,organizer_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
        `, [event.title, event.description, event.category, event.date, event.location, event.total_seats, event.total_seats, event.price, event.organizer_id])


    return result
}

const UpdaeteAEventInDB = async (req: Request) => {

    const id = Number(req.params.id)
    const userId = Number(req.user?.id)

    if (!Number.isFinite(id) || id <= 0 || id > 2147483647) {
        throw new AppError("invalid id", 400);
    }

    const event = await pool.query(`
        SELECT * FROM Events
        WHERE id= $1`, [id])

    if (event.rowCount === 0) {
        throw new AppError("event not found", 404)
    }

    if (userId !== event.rows[0].organizer_id) {
        throw new AppError("not the owner", 403)
    }

    const getSoldTickets = async (id: number) => {
        const result = await pool.query(`
        SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
        FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
        `, [id])

        return result.rows[0].sold as number
    }

    const validateData = updatedEventvalidation.safeParse(req.body)

    if (!validateData.success) {
        const errors = validateData.error.issues.map((issue) => ({
            field: issue.path.join(".") || "body",
            message: issue.message,
        }));
        throw new AppError("Validation Error", 400, errors);
    }

    const UpdateData = validateData.data

    let availabel_seat: number | null = null;
    if (UpdateData.total_seats !== undefined) {
        const soldTickets = await getSoldTickets(id)
        availabel_seat = Number(UpdateData.total_seats) - soldTickets
        if (availabel_seat < 0) {
            throw new AppError("total_seats cannot be lower than tickets already sold", 400)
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
        `, [UpdateData.title ?? null, UpdateData.description ?? null, UpdateData.category ?? null, UpdateData.date ?? null, UpdateData.location ?? null, UpdateData.total_seats ?? null, availabel_seat ?? null, UpdateData.price ?? null, id])

    return result
}

const deleteAEventInDB = async (req: Request) => {

    const id = Number(req.params.id)
    const userId = Number(req.user?.id)

    console.log(id, typeof (id));

    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        throw new AppError("invalid id", 400);
    }


    const event = await pool.query(`
        SELECT * FROM Events
        WHERE id= $1`, [id])




    if (event.rowCount === 0) {
        throw new AppError("event not found", 404)
    }

    if (userId !== event.rows[0].organizer_id) {
        throw new AppError("not the owner", 403)
    }

    const isConfirmed = await pool.query(`
        SELECT * FROM Bookings WHERE event_id = $1 AND status = 'confirmed'
        `, [id])

    if (isConfirmed.rowCount !== 0) {
        throw new AppError("event has confirmed bookings", 400)
    }

    const result = await pool.query(`DELETE FROM Events WHERE id= $1`, [id])

    return result

}


export const eventRepository = {
    createEvent,
    getAllEvents,
    getSingleEvents,
    UpdaeteAEventInDB,
    deleteAEventInDB
}