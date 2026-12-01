import { Router, type Response } from "express";
import { userControll } from "./User.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";

const route = Router()

route.post("/signup", userControll.userSignUpCOntroll)
route.post("/login", userControll.userLoginCOntroll)


export const UserRouter = route