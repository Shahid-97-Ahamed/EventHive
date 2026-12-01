import { AppError } from "../../utils/AppError";
import { eventRepository } from "../event/event.repository";
import { bookingRepository } from "./booking.repository";
import { CreateBookingInput } from "./booking.validation";

export const bookingService = {
    create: async (attendeeId: number, input: CreateBookingInput) => {
        const event = await eventRepository.findId(input.event_id);
        if (!event) {
            throw new AppError(404, "Event not found");
        }
        if (event.organizer_id === attendeeId) {
            throw new AppError(403, "Forbidden: you cannot book your own event");
        }
        if (new Date(event.date).getTime() < Date.now()) {
            throw new AppError(400, "Event date has already passed");
        }
        if (event.available_seats < input.tickets_booked) {
            throw new AppError(400, "Not enough seats available");
        }

        const totalPrice = Number(event.price) * input.tickets_booked;
        const booking = await bookingRepository.createBooking(
            event.id,
            attendeeId,
            input.tickets_booked,
            totalPrice,
        );
        if (!booking) {
            throw new AppError(400, "Not enough seats available");
        }
        return booking;
    },

    list: async (attendeeId: number) => {
        const rows = await bookingRepository.listByAttendee(attendeeId);
        return rows.map((row) => ({
            id: row.id,
            event_id: row.event_id,
            attendee_id: row.attendee_id,
            tickets_booked: row.tickets_booked,
            total_price: row.total_price,
            status: row.status,
            created_at: row.created_at,
            updated_at: row.updated_at,
            event: {
                id: row.event_id,
                title: row.event_title,
                date: row.event_date,
                location: row.event_location,
            },
        }));
    },
};