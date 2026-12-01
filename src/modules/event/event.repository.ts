import { pool } from '../../config/db';
import { CreateEventInput, UpdateEventInput } from './event.validation';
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
    findId: async (id: number) => {
        const result = await pool.query(`
            SELECT * FROM events WHERE id =$1`, [id]);
        return result.rows[0]
    },
    findOrganizer: async (organizerId: number) => {
        const result = await pool.query(`SELECT id,name,email FROM users WHERE id =$1`, [organizerId])
        return result.rows[0]
    },
    getSoldSeats: async (eventId: number) => {
        const result = await pool.query(`
            SELECT COALESCE(SUM(tickets_booked), 0) AS sold
            FROM bookings
            WHERE event_id = $1 AND status = 'confirmed'`, [eventId]);
        return Number(result.rows[0].sold);
    },
    update: async (id: number, input: UpdateEventInput, availableSeats?: number) => {
        const fields = ["title", "description", "category", "date", "location", "total_seats", "price"] as const;
        const sets: string[] = [];
        const values: unknown[] = [];

        for (const field of fields) {
            const value = input[field];
            if (value !== undefined) {
                values.push(value);
                sets.push(`${field} = $${values.length}`);
            }
        }
        if (availableSeats !== undefined) {
            values.push(availableSeats);
            sets.push(`available_seats = $${values.length}`);
        }
        sets.push("updated_at = NOW()");

        values.push(id);
        const result = await pool.query(
            `UPDATE events SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING *`,
            values,
        );
        return result.rows[0];
    },

    countConfirmedBookings: async (eventId: number) => {
        const result = await pool.query(`
            SELECT COUNT(*) AS count FROM bookings
            WHERE event_id = $1 AND status = 'confirmed'`, [eventId]);
        return Number(result.rows[0].count);
    },
    remove: async (id: number) => {
        await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
    },

}