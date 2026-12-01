import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";
import jwt from "jsonwebtoken"

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {

    const header = req.headers.authorization

    if (!header) {
        throw new AppError("missing / invalid token", 401)
    }

    try {

        const token = header.startsWith("Bearer ") ? header.slice(7).trim() : header.trim()
        const decodeToken = jwt.verify(token, process.env.JWT_SECRET as string) as {
            id: number,
            role: "attendee" | "organizer";
        }

        req.user = { id: decodeToken.id, role: decodeToken.role }


    } catch (error) {
        throw new AppError("missing / invalid token", 401)

    }

    next()

}

export const authorize = (...role: Array<"attendee" | "organizer">) => (req: Request, res: Response, next: NextFunction) => {

    
    if (!req.user || !role.includes(req.user.role)) {

        throw new AppError("caller is not an organizer", 403)
    }

    next()
}