import express, { type Application, type Request, type Response } from "express"
import  cors from "cors";
import { AppError } from "./utils/AppError";
import { errorHandler } from "./middleware/error.middleware";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";
import { bookingRouter } from "./modules/booking/booking.route";
const app:Application =express(); 

app.use(cors())
app.use(express.json()); //req.body te jeson pawar jonno

app.get("/",(req:Request,res:Response)=>{
    res.status(200).json({
        success:true,
        message:"EventHive API is running"
    })
})

app.use("/api/v1/auth",authRouter);

//for event router
app.use("/api/v1/events",eventRouter)

app.use("/api/v1/bookings",bookingRouter)
//if any typr if route don't match!!!
app.use((_req,_res,next)=>{
    next(new AppError(404,"Route not found"));
})


//at last
app.use(errorHandler)



export default app;