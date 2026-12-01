import { AppError } from "../../utils/AppError";
import { eventRepository } from "./event.repository";
import { CreateEventInput, UpdateEventInput } from "./event.validation";

export const eventService ={
    create:async(organizerId:number,input:CreateEventInput)=>{
        return eventRepository.create(organizerId,input)
    },
    list:async(search?: string)=>{
        return eventRepository.list(search)
    },
    getId:async(id:number)=>{
        const event =await eventRepository.findId(id);
        if(!event){
            throw new AppError(404,"Event not found")
        }
        const organizer =await eventRepository.findOrganizer(event.organizer_id)
        return {...event,organizer}
    },
        update: async (id: number, userId: number, input: UpdateEventInput) => {
        const event = await eventRepository.findId(id);
        if (!event) {
            throw new AppError(404, "Event not found");
        }
        if (event.organizer_id !== userId) {
            throw new AppError(403, "Forbidden: you can only update your own event");
        }

        let availableSeats: number | undefined;
        if (input.total_seats !== undefined) {
            const sold = await eventRepository.getSoldSeats(id);
            availableSeats = input.total_seats - sold;
            if (availableSeats < 0) {
                throw new AppError(400, "total_seats cannot be less than already booked seats");
            }
        }
        return eventRepository.update(id, input, availableSeats);
    },
    //ai kane remove hoibo
        remove: async (id: number, userId: number) => {
        const event = await eventRepository.findId(id);
        if (!event) {
            throw new AppError(404, "Event not found");
        }
        if (event.organizer_id !== userId) {
            throw new AppError(403, "Forbidden: you can only delete your own event");
        }
        const confirmed = await eventRepository.countConfirmedBookings(id);
        if (confirmed > 0) {
            throw new AppError(400, "Cannot delete event with confirmed bookings");
        }
        await eventRepository.remove(id);
    },
}