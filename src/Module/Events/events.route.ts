import { Router } from "express";
import { eventController } from "./events.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";

const route = Router()

route.get("/", eventController.getAllEventsControll)
route.get("/:id", eventController.getSingleEventsControll)
route.post("/", authenticate, authorize("organizer"), eventController.eventCreate)
route.patch("/:id", authenticate, authorize("organizer"), eventController.updateEvent)
route.delete("/:id", authenticate, authorize("organizer"), eventController.deleteEvent)

export const eventRouter = route