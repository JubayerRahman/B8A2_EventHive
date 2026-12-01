import { z } from "zod"

export const eventvalidation = z.object({
    title : z.string().trim().min(1, "A title is required"),
    description : z.string().trim().min(1, "A description is required"),
    category : z.string().trim().min(1, "A catagory is required"),
    date : z.string().refine((D)=> !isNaN(Date.parse(D)), "A valid Date is required"),
    location : z.string().trim().min(1, "A location is required"),
    total_seats : z.number("Must be a number").int("must be a full number").min(1, "Must be at list 1"),
    price : z.number("must be a number").min(0, "must be 0 or grater then it")
})

export const updatedEventvalidation = z.object({
    title : z.string().trim().min(1, "A title is required"),
    description : z.string().trim().min(1, "A description is required"),
    category : z.string().trim().min(1, "A catagory is required"),
    date : z.string().refine((D)=> !isNaN(Date.parse(D)), "A valid Date is required"),
    location : z.string().trim().min(1, "A location is required"),
    total_seats : z.number("Must be a number").int("must be a full number").min(1, "Must be at list 1"),
    price : z.number("must be a number").min(0, "must be 0 or grater then it")
})
.partial()
.refine(
    (data) => Object.values(data).some((val) => val !== undefined),
    { message: "At least one field must be provided to update" }
)