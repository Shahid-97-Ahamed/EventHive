import { AppError } from "../../utils/AppError";
import { eventRepository } from "./event.repository";
import { CreateEventInput } from "./event.validation";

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
    }
}