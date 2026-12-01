import { Request, Response } from "express";
import { eventService } from "./event.service";
import { sendResponse } from "../../utils/sendResponse";
import { AppError } from "../../utils/AppError";

export const eventController ={
    create:async(req:Request,res:Response)=>{
        const event =await eventService.create(req.user.id,req.body);
        sendResponse(res,201,"Event created successfully",event)
    },
    list:async(req: Request, res: Response)=>{
        const search =typeof req.query.search ==="string" ? req.query.search.trim():undefined
        const events =await eventService.list(search);
        sendResponse(res,200,"Events retrieved successfully",events)
    },
    getId:async(req:Request,res:Response)=>{
        const id =Number(req.params.id);
        if(!Number.isInteger(id) || id <= 0){
            throw new AppError(400,"Invalid event id")
        }
        const event =await eventService.getId(id);
        sendResponse(res,200,"Event retrieved successfully",event)
    },
        update: async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid event id");
        }
        const event = await eventService.update(id, req.user.id, req.body);
        sendResponse(res, 200, "Event updated successfully", event);
    },
    //remove me jonno

        remove: async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid event id");
        }
        await eventService.remove(id, req.user.id);
        sendResponse(res, 200, "Event deleted successfully", null);
    },
}