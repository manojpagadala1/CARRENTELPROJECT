# TN SELF DRIVES — REST API Documentation

Base URL (local): `http://127.0.0.1:8000/api`  
Authentication: **JWT Bearer Token** (`Authorization: Bearer <access_token>`) for protected admin endpoints.

---

## Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health/` | Public | Returns `{ "status": "ok", "service": "tn-self-drives-api" }` |

## Authentication & Admin Stats

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/login/` | Public | Obtain JWT `access` + `refresh` tokens (staff users only) |
| `POST` | `/auth/refresh/` | Public | Exchange refresh token for new access token |
| `GET` | `/auth/me/` | Bearer | Current authenticated user profile |
| `GET` | `/auth/stats/` | Admin | Counts of vehicles, bookings by status, unread messages, banners, reviews |

## Vehicles

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/vehicles/` | Public | List active vehicles (supports `?category=SUV&transmission=Automatic&search=creta`) |
| `GET` | `/vehicles/{slug_or_id}/` | Public | Retrieve vehicle details |
| `POST` | `/vehicles/` | Admin | Create a vehicle |
| `PATCH` | `/vehicles/{slug_or_id}/` | Admin | Update vehicle fields, price, availability, or `.glb` URL |
| `DELETE` | `/vehicles/{slug_or_id}/` | Admin | Delete a vehicle |

## Bookings

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/bookings/` | Public | Submit booking request; validates dates, calculates duration & estimate server-side, generates unique `TN-YYYYMMDD-XXXX` reference |
| `GET` | `/bookings/lookup/?ref=...&mobile=...` | Public | Look up booking status using matching reference code and 10-digit mobile |
| `GET` | `/bookings/` | Admin | List all booking requests (filter by `?status=pending`) |
| `PATCH` | `/bookings/{id}/update_status/` | Admin | Update status (`pending`, `confirmed`, `rejected`, `completed`, `cancelled`) and `admin_notes` |

## Promotional Banners

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/banners/active/` | Public | Returns currently active banner, or `204 No Content` if none confirmed active |
| `GET` / `POST` / `PATCH` / `DELETE` | `/banners/` | Admin | Manage draft and active promotional banners |

## Customer Reviews

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/reviews/` | Public | Published genuine customer reviews |
| `POST` / `PATCH` / `DELETE` | `/reviews/` | Admin | Add, verify, publish, or remove reviews |

## Contact Messages

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/contact/` | Public | Submit inquiry form message |
| `GET` | `/contact/` | Admin | List customer inquiries |
| `PATCH` | `/contact/{id}/mark_read/` | Admin | Toggle read state |
