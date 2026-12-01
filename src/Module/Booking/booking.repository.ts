import { pool } from "../../Config/db/db";

export interface NbookingData {
    "event_id": number,
    "attendee_id": number,
    "tickets_booked": number,
    "total_price": number,
    "status": string,
}

const singleEvent = async (id: number) => {
    const result = await pool.query(`SELECT * FROM Events WHERE id= $1 ORDER BY created_at DESC`, [id])
    return result.rows[0]
}
const singleBooking = async (id: number) => {
    const result = await pool.query(`SELECT b.*, e.date AS event_date
         FROM bookings b
         JOIN events e ON e.id = b.event_id
         WHERE b.id = $1`, [id])
    return result.rows[0]
}

const MakeAbookingInDB = async (data: NbookingData) => {

    const { event_id, attendee_id, tickets_booked, total_price, status } = data


    const result = await pool.query(`
        INSERT INTO Bookings (event_id,attendee_id, tickets_booked, total_price, status) VALUES ($1,$2,$3,$4,$5) RETURNING *
        `, [event_id, attendee_id, tickets_booked, total_price, status])

    const UpdateEventsSeats = await pool.query(`
            UPDATE Events 
            SET
            available_seats = available_seats -  $1 , updated_at = NOW()
            where id = $2 RETURNING id, available_seats
            `, [tickets_booked, event_id])

    if (result.rowCount !== 0) {
        UpdateEventsSeats
    }


    return result
}

const FeathBookingsFromDB = async (userId: number) => {

    const bookinList = await pool.query(`
        SELECT * FROM Bookings WHERE attendee_id = $1 ORDER BY created_at DESC, id DESC
        `, [userId])

    const eventIds = [...new Set(bookinList.rows.map(b => b.event_id))]

    const eventList = await pool.query(`
        SELECT id, title, date, location FROM Events WHERE id = ANY($1::INT[]) ORDER BY created_at DESC
        `, [eventIds])


    const eventMap = new Map(eventList.rows.map(e => [e.id, e]))

    const result = bookinList.rows.map(b => ({
        id: b.id,
        event: eventMap.get(b.event_id),
        tickets_booked: b.tickets_booked,
        total_price: b.total_price,
        status: b.status,
        created_at: b.created_at,
    }))

    return result
}

const cancalAbookingInDB = async (id: number) => {
    const result = await pool.query(`
        UPDATE Bookings 
        SET status = 'cancelled', updated_at = NOW() WHERE id= $1 RETURNING *
        `, [id])

    if (result.rowCount !== 0) {
        const reseetTheSeatNumbers = await pool.query(`
            UPDATE Events
            SET available_seats = available_seats +  $1 , updated_at = NOW()
            WHERE id =$2
            `, [result.rows[0].tickets_booked, result.rows[0].event_id])

        reseetTheSeatNumbers

    }

    return result.rows[0]
}

export const BookingRepsitory = {
    singleEvent,
    singleBooking,
    MakeAbookingInDB,
    FeathBookingsFromDB,
    cancalAbookingInDB
}