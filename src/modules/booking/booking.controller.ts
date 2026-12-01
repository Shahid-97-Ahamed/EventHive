import { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

export const bookingController = {
    create: async (req: Request, res: Response) => {
        const booking = await bookingService.create(req.user.id, req.body);
        sendResponse(res, 201, "Booking created successfully", booking);
    },
    list: async (req: Request, res: Response) => {
        const bookings = await bookingService.list(req.user.id);
        sendResponse(res, 200, "Bookings retrieved successfully", bookings);
    },
};