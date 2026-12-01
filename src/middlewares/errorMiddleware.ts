import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

const errorMiddleware = (error: Error, req: Request, res: Response, next: NextFunction) => {
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            "success": false,
            "message": error.message,
            ...(error.errors ? { errors: error.errors } : {}),
        })
    }

    return res.status(500).json({
        success: false,
        message: "Internal Server Error"
    })
}

export default errorMiddleware