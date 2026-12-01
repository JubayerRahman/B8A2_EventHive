import type { Request } from "express";
import bcrypt from "bcrypt"
import { LoginUserValidation, UserValidation } from "./users.validation";
import { userRepository } from "./user.repository";
import AppError from "../../utils/AppError";
import jwt, { type SignOptions } from "jsonwebtoken"

const registerUsers = async (req: Request) => {

    const validatedData = UserValidation.safeParse(req.body)

    if (!validatedData.success) {
        const errors = validatedData.error.issues.map((issue) => ({
            field: issue.path.join(".") || "body",
            message: issue.message,
        }));
        throw new AppError("Validation Error", 400, errors);
    }

    const { name, email, password, role } = validatedData.data

    const emailVerification = await userRepository.filterbyEmail(email)

    if (emailVerification.rowCount !== 0) {
        throw new AppError("Email already exists", 409)
    }

    const hashPassword = await bcrypt.hash(password, 10)


    return userRepository.Createusers(name, email, hashPassword, role ?? "attendee")


}

const loginUser = async (req: Request) => {

    const validateData = LoginUserValidation.safeParse(req.body)
    const { password } = req.body

    if (!validateData.success) {
        const errors = validateData.error.issues.map((issue) => ({
            field: issue.path.join(".") || "body",
            message: issue.message,
        }));
        throw new AppError("Validation Error", 400, errors);
    }

    const user = await userRepository.filterbyEmail(validateData.data.email)

    if (user.rowCount === 0) {
        throw new AppError("invalid email or password", 401)
    }

    const passCompare = await bcrypt.compare(password, user.rows[0].password)

    if (!passCompare) {
        throw new AppError("invalid email or password", 401)
    }

    const token = jwt.sign(
        { id: user.rows[0].id, role: user.rows[0].role },
        process.env.JWT_SECRET as string,
        { expiresIn: process.env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]> }
    )

    return {
        token,
        user: { id: user.rows[0].id, name: user.rows[0].name, email: user.rows[0].email, role: user.rows[0].role }
    }



}



export const userService = {
    registerUsers,
    loginUser
}