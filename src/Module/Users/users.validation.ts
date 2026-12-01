import { z } from "zod"

export const UserValidation =  z.object({

    name : z.string().trim().min(1, "Name is requaired"),
    email : z.email( "plese provide a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters" ),
    role: z.enum(["attendee", "organizer"]).default("attendee"),
})

export const LoginUserValidation =  z.object({
    email : z.email( "plese provide a valid email"),
    password: z.string().min(1, "Password is required" ),
})

