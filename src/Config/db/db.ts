import { Pool } from 'pg'
import "dotenv/config"

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is missing!")
}


export const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

export const initDB = async () => {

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
            `)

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
            `)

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
            `)

        console.log("Eventhive connected successfully with DB");

    } catch (error) {
        console.log(error);
    }
}

