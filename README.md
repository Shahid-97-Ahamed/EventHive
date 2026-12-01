# EventHive API

A backend API for event creation and ticket booking. Organizers create and manage events, attendees book and cancel tickets.

- **Live URL:** https://eventhive-api-bay.vercel.app
- **Repository:** https://github.com/Shahid-97-Ahamed/EventHive
-   - Question 3: SQL Injection and Parameterized Queries
  - Question 5: Centralized Error Handling
- **Video explanation:** [Watch the interview videos](https://drive.google.com/drive/folders/1hRvEwPvAK3kIlcUEuvlhArkpMNKwtBh9?usp=sharing)
## Tech Stack

- Node.js, TypeScript (strict mode), Express 5
- PostgreSQL (Neon) with the native `pg` Pool, raw parameterized SQL (no ORM)
- bcrypt (password hashing), jsonwebtoken (JWT auth), Zod (validation)
- Deployed on Vercel, database on Neon

## Architecture

Layered structure. Each request flows `route -> controller -> service -> repository`.

| Layer | Responsibility |
|---|---|
| Route | Path, HTTP method, middleware order |
| Controller | Reads the request, calls the service, sends the response |
| Service | Business rules (ownership, seat checks, date checks), throws `AppError` |
| Repository | The only layer that runs SQL |

Other parts:
- `AppError` is a custom error class with a status code.
- A centralized error middleware turns every error into `{ success: false, message, errors? }`. Stack traces and raw SQL errors are never exposed.
- `authenticate` middleware verifies the JWT, and `authorize(...roles)` checks the role.
- Booking and cancel run inside a PostgreSQL **transaction** so the seat count and the booking row always change together.

## Project Structure

```
src/
  config/        db.ts, env.ts
  middleware/    auth.middleware.ts, error.middleware.ts, validate.middleware.ts
  modules/
    auth/        route, controller, service, repository, validation
    event/       route, controller, service, repository, validation
    booking/     route, controller, service, repository, validation
  types/         express.d.ts
  utils/         AppError.ts, sendResponse.ts
  app.ts
  server.ts
schema.sql
```

## Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/Shahid-97-Ahamed/EventHive.git
   cd EventHive
   npm install
   ```
2. Create a PostgreSQL database (for example on Neon) and run `schema.sql` in its SQL editor.
3. Create a `.env` file from `.env.example` and fill in your values.
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Build and run for production:
   ```bash
   npm run build
   npm start
   ```

### .env.example

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d
```

## API Documentation

Base URL: `https://eventhive-api-bay.vercel.app`

Protected routes need this header:

```
Authorization: Bearer <token>
```

### Response format

Success:
```json
{ "success": true, "message": "...", "data": {} }
```

Error:
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "email", "message": "Invalid email address" }]
}
```

### Auth

#### 1. POST `/api/v1/auth/signup` (public)

Body:
```json
{ "name": "Rahim", "email": "rahim@example.com", "password": "123456", "role": "organizer" }
```
`role` is optional (`attendee` or `organizer`, default `attendee`).

- **201** returns `{ id, name, email, role, created_at, updated_at }` (no password)
- **400** validation error, **409** email already registered

#### 2. POST `/api/v1/auth/login` (public)

Body:
```json
{ "email": "rahim@example.com", "password": "123456" }
```
- **200** returns `{ token, user: { id, name, email, role } }`
- **400** validation error, **401** invalid email or password (same message for both)

### Events

#### 3. POST `/api/v1/events` (organizer only)

Body:
```json
{
  "title": "Tech Summit",
  "description": "Annual tech event",
  "category": "tech",
  "date": "2026-12-25T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 100,
  "price": 1500
}
```
`organizer_id` comes from the token, and `available_seats` starts equal to `total_seats`.

- **201** returns the created event (`price` is a string such as `"1500.00"`)
- **400** validation, **401** no or invalid token, **403** not an organizer

#### 4. GET `/api/v1/events?search=` (public)

`search` is optional. It matches `title` or `description` (case-insensitive) and results are newest first.

- **200** returns an array of events, or `[]` if nothing matches

#### 5. GET `/api/v1/events/:id` (public)

- **200** returns the event plus `organizer: { id, name, email }`
- **400** invalid id, **404** event not found

#### 6. PATCH `/api/v1/events/:id` (organizer who owns the event)

Body: at least one of `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.

If `total_seats` changes, `available_seats = new total_seats - seats already sold` (confirmed bookings). A negative result is rejected. `updated_at` is refreshed.

- **200** returns the updated event
- **400** validation, no fields, invalid id, or seats lower than already sold
- **401**, **403** (not the owner), **404**

#### 7. DELETE `/api/v1/events/:id` (organizer who owns the event)

- **200** with `data: null`. Cancelled bookings of the event are removed with it.
- **400** the event has confirmed bookings or the id is invalid
- **401**, **403**, **404**

### Bookings

#### 8. POST `/api/v1/bookings` (any logged-in user)

Body:
```json
{ "event_id": 1, "tickets_booked": 2 }
```
Checks run in this order: event exists (404), user is not the event's organizer (403), event date not passed (400), enough seats (400).
`total_price = price x tickets_booked`. Seats are reduced and the booking is created with status `confirmed` in one transaction.

- **201** returns the booking
- **400**, **401**, **403**, **404**

#### 9. GET `/api/v1/bookings` (any logged-in user)

Returns only the user's own bookings, newest first, each with `event: { id, title, date, location }`.

- **200** returns an array, or `[]` if empty
- **401**

#### 10. PATCH `/api/v1/bookings/:id/cancel` (booking owner)

Sets the booking status to `cancelled` and returns the tickets to the event's `available_seats` in one transaction.

- **200** returns the cancelled booking
- **400** invalid id or the event date has passed
- **401**, **403** (not the owner), **404**, **409** (already cancelled)

## Database

`schema.sql` creates three tables: `users`, `events`, `bookings`, with `NOT NULL`, `UNIQUE`, `CHECK` and foreign key constraints. Deleting an event cascades to its bookings. All timestamps use `TIMESTAMPTZ`.
