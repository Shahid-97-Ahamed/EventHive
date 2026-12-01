import { pool } from "../../config/db";

export const bookingRepository = {
    createBooking: async (
        eventId: number,
        attendeeId: number,
        ticketsBooked: number,
        totalPrice: number,
    ) => {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            const seatUpdate = await client.query(
                `UPDATE events
                 SET available_seats = available_seats - $1
                 WHERE id = $2 AND available_seats >= $1`,
                [ticketsBooked, eventId],
            );
            if (seatUpdate.rowCount === 0) {
                await client.query("ROLLBACK");
                return null;
            }

            const result = await client.query(
                `INSERT INTO bookings
                 (event_id, attendee_id, tickets_booked, total_price, status)
                 VALUES ($1, $2, $3, $4, 'confirmed')
                 RETURNING *`,
                [eventId, attendeeId, ticketsBooked, totalPrice],
            );

            await client.query("COMMIT");
            return result.rows[0];
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    },

    listByAttendee: async (attendeeId: number) => {
        const result = await pool.query(
            `SELECT b.*,
                    e.title AS event_title,
                    e.date AS event_date,
                    e.location AS event_location
             FROM bookings b
             JOIN events e ON e.id = b.event_id
             WHERE b.attendee_id = $1
             ORDER BY b.created_at DESC`,
            [attendeeId],
        );
        return result.rows;
    },

        findById: async (id: number) => {
        const result = await pool.query(
            `SELECT * FROM bookings WHERE id = $1`,
            [id],
        );
        return result.rows[0];
    },

    cancelBooking: async (bookingId: number, eventId: number, ticketsBooked: number) => {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            const result = await client.query(
                `UPDATE bookings
                 SET status = 'cancelled', updated_at = NOW()
                 WHERE id = $1 AND status = 'confirmed'
                 RETURNING *`,
                [bookingId],
            );
            if (result.rowCount === 0) {
                await client.query("ROLLBACK");
                return null;
            }

            await client.query(
                `UPDATE events
                 SET available_seats = available_seats + $1
                 WHERE id = $2`,
                [ticketsBooked, eventId],
            );

            await client.query("COMMIT");
            return result.rows[0];
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    },
};