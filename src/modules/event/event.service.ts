import { eventRepository } from "./event.repository";
import { CreateEventInput } from "./event.validation";

export const eventService ={
    create:async(organizerId:number,input:CreateEventInput)=>{
        return eventRepository.create(organizerId,input)
    },
    list:async(search?: string)=>{
        return eventRepository.list(search)
    }
}