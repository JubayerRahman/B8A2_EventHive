import type { Request, Response } from "express";
import { userService } from "./user.service";

const userSignUpCOntroll = async (req: Request, res: Response) => {


    const result = await userService.registerUsers(req)

    res.status(201).json({
        "success": true,
        "message": "User registered successfully",
        "data": result.rows[0]
    })
}


const userLoginCOntroll = async (req: Request, res: Response) => {
    const result = await userService.loginUser(req)

    res.status(200).json({
        "success": true,
        "message": "Login successful",
        "data": result
    })
}

export const userControll = {
    userSignUpCOntroll,
    userLoginCOntroll
}