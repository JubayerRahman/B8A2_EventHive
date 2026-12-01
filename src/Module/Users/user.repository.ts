import { pool } from "../../Config/db/db";

const filterbyEmail = async (email: string) => {
    const result = await pool.query(`SELECT  id, name, email, password, role FROM Users WHERE email = $1`, [email])
    return result
}

const Createusers = async (name: string, email: string, hashPassword: string, role: string) => {
    const result = await pool.query(`
        INSERT INTO Users (name, email, password, role) VALUEs ($1, $2, $3, $4)  RETURNING id, name, email, role, created_at, updated_at
        `, [name, email, hashPassword, role])

    return result
}


export const userRepository = {
    filterbyEmail,
    Createusers,
}