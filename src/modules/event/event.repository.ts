import { pool } from '../../config/db';
import { CreateEventInput } from './event.validation';
export const eventRepository = {
    create: async (organizerId: number, input: CreateEventInput) => {
        const result = await pool.query(`
            INSERT INTO events 
            (title,description,category,date,location,
            total_seats,available_seats,price,organizer_id)
        VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8)
        RETURNING *`,
            [input.title,
            input.description,
            input.category,
            input.date,
            input.location,
            input.total_seats,
            input.price,
                organizerId,]);
        return result.rows[0]
    },
    list: async (search?: string) => {
        if (search) {
            const result = await pool.query(`
                SELECT * FROM events
                WHERE title ILIKE $1 OR description ILIKE $1
                ORDER BY created_at DESC`, [`%${search}%`]);
            return result.rows;
        }
        const result = await pool.query(`
            SELECT * FROM events ORDER BY created_at DESC`)
            return result.rows
    },
    findId:async(id:number)=>{
        const result =await pool.query(`
            SELECT * FROM events WHERE id =$1`,[id]);
        return result.rows[0]
    },
    findOrganizer:async(organizerId:number)=>{
        const result =await pool.query(`SELECT id,name,email FROM users WHERE id =$1`,[organizerId])
        return result.rows[0]
    }
        
}