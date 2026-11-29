import { Request, Response } from "express";
import { eventService } from "./event.service";
import { sendResponse } from "../../utils/sendResponse";

export const eventController ={
    create:async(req:Request,res:Response)=>{
        const event =await eventService.create(req.user.id,req.body);
        sendResponse(res,201,"Event created successfully",event)
    }
}