import { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./booking.service";
import { AppError } from "../../utils/AppError";

export const bookingController = {
    create: async (req: Request, res: Response) => {
        const booking = await bookingService.create(req.user.id, req.body);
        sendResponse(res, 201, "Booking created successfully", booking);
    },
    list: async (req: Request, res: Response) => {
        const bookings = await bookingService.list(req.user.id);
        sendResponse(res, 200, "Bookings retrieved successfully", bookings);
    },

        cancel: async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid booking id");
        }
        const booking = await bookingService.cancel(id, req.user.id);
        sendResponse(res, 200, "Booking cancelled successfully", booking);
    },
};