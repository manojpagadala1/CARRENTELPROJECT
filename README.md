# TN SELF DRIVES — Premium 3D Car Rental Platform

> **DRIVE • EXPLORE • ENJOY**  
> *Rent a Car... Travel Freely...*

A full-stack, interactive 3D self-drive car rental web platform built for **TN SELF DRIVES** (Ayyappa Society, Madhapur, Hyderabad, Telangana, India).

- **Contact:** `9515846153` / `7095035386`
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, GSAP, Three.js, React Three Fiber, Drei, React Hook Form, Zod, Lucide Icons
- **Backend:** Python Django 5.1, Django REST Framework, SimpleJWT, django-cors-headers, django-filter, WhiteNoise, Gunicorn
- **Database:** PostgreSQL (via `DATABASE_URL`; zero-config SQLite fallback for local dev when `DATABASE_URL` is blank)

---

## Key Features

- **Cinematic 3D Hero Section**: Real-time Three.js studio car scene with procedural softbox reflections, reflective floor, mouse-parallax camera, subtle car yaw rotation, lighting pulse, atmospheric particles, and smooth entrance animation — plus automatic optimized fallback for low-tier/non-WebGL devices and `prefers-reduced-motion`.
- **Interactive 3D Car Showroom**: Switch between **Toyota Innova**, **Hyundai Creta**, **Maruti Suzuki Baleno**, and **Maruti Suzuki Swift** with 360° orbit inspection, zoom, auto-rotate toggle, camera reset, live paint finish swatches, and studio photo toggle. Built-in support for custom `.glb` / `.gltf` 3D assets via `useGLTF`.
- **Fleet Discovery & Filtering**: Dedicated `/fleet` catalog page and `/fleet/:slug` vehicle detail pages with category pills (`All Cars`, `Hatchback`, `Sedan`, `SUV`, `Family Car`), transmission/fuel filters, search, and full-spec modal.
- **Booking Request Engine**: Zod + React Hook Form validated booking workflow with live duration & estimated cost calculation, invalid date prevention, unique `TN-YYYYMMDD-XXXX` booking reference generation, database persistence, optional SMTP email notifications, honest availability-verification disclaimer, and WhatsApp confirmation link.
- **Booking Status Lookup**: Customers can check live status at `/track` using their reference code + mobile number.
- **Honest Business Content**:
  - Editable sample pricing and specs are clearly labelled until confirmed by the business.
  - No fabricated customer reviews — displays only verified, admin-approved reviews.
  - Promotional banner defaults to **Draft (inactive)** so unconfirmed seasonal offers (such as Sankranthi offers) are never published by accident.
- **Secure Admin Dashboard (`/admin`)**: JWT-authenticated staff portal to manage vehicles (including custom `.glb` URLs & sample pricing flags), review/update booking statuses (`Pending`, `Confirmed`, `Rejected`, `Completed`, `Cancelled`), publish/draft promo banners, approve customer reviews, and track contact inquiries.

---

## Project Structure

```text
tn-self-drives/
├── frontend/
│   ├── public/
│   │   ├── images/            # High-res studio vehicle & road-trip photography
│   │   ├── models/            # Drop-in folder for custom .glb/.gltf 3D models
│   │   └── favicon.svg
│   ├── src/
│   │   ├── animations/        # Motion presets, BrandLoader, CursorGlow
│   │   ├── components/        # Navbar, Footer, PromoBannerBar, VehicleCard, Modal
│   │   ├── hooks/             # useAuth, usePerformanceTier, useReducedMotion
│   │   ├── pages/             # Home, Fleet, VehicleDetail, Booking, Track, Contact, Admin
│   │   ├── sections/          # Hero, Showroom, WhyChoose, HowItWorks, Fleet, Journey, Reviews, Contact
│   │   ├── services/          # Typed REST API client
│   │   ├── styles/            # Tailwind design tokens & utilities
│   │   ├── three/             # HeroScene, ShowroomScene, ProceduralCar3D, GLBCarModel, StudioEnvironment, RoadJourneyScene
│   │   ├── types/             # Shared TypeScript interfaces
│   │   ├── utils/             # Constants, INR pricing, Zod schemas
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── vercel.json
│   └── .env.example
├── backend/
│   ├── config/                # settings.py, urls.py, wsgi.py, asgi.py
│   ├── vehicles/              # Vehicle, PromoBanner, CustomerReview, ContactMessage + seed_tn_data
│   ├── bookings/              # Booking model, validation, email notifications, tests
│   ├── users/                 # JWT login/refresh, admin stats
│   ├── manage.py
│   ├── requirements.txt
│   ├── build.sh
│   ├── render.yaml
│   └── .env.example
├── API_DOCS.md
├── .gitignore
└── README.md
```

---

## Local Setup

### 1. Backend Setup (Django REST Framework)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Edit .env with your own SECRET_KEY, admin credentials, and optional PostgreSQL DATABASE_URL
python manage.py migrate
python manage.py seed_tn_data
python manage.py runserver 8008
```

API will run at `http://127.0.0.1:8008/api/` (health check: `http://127.0.0.1:8008/api/health/`).

### 2. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend will run at `http://localhost:5173` (with Vite proxying `/api` to `http://127.0.0.1:8008`; override via `VITE_DEV_PROXY_TARGET` if using another port).

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Purpose |
| --- | --- |
| `DJANGO_SECRET_KEY` | Strong random secret key for production |
| `DJANGO_DEBUG` | `True` locally, `False` in production |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated hostnames (e.g., `api.yourdomain.com,.onrender.com`) |
| `DATABASE_URL` | PostgreSQL connection URL (empty locally uses SQLite fallback) |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins (e.g., `https://tn-self-drives.vercel.app`) |
| `TN_ADMIN_USERNAME` | Initial admin username created by `seed_tn_data` |
| `TN_ADMIN_EMAIL` | Initial admin email |
| `TN_ADMIN_PASSWORD` | Strong initial admin password (rotate after first login) |
| `EMAIL_BACKEND` | `django.core.mail.backends.smtp.EmailBackend` for live email alerts |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` | SMTP credentials |
| `DEFAULT_FROM_EMAIL` | Sender address for booking notifications |
| `ADMIN_NOTIFICATION_EMAIL` | Staff inbox for new booking alerts |
| `WHATSAPP_BUSINESS_NUMBER` | Digits only with country code (default `919515846153`) |

### Frontend (`frontend/.env`)
| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | `/api` locally (proxied) or `https://your-backend.onrender.com/api` in prod |
| `VITE_WHATSAPP_NUMBER` | Optional WhatsApp override (`919515846153`) |
| `VITE_GOOGLE_MAPS_URL` | Google Maps link for Ayyappa Society, Madhapur, Hyderabad |

---

## PostgreSQL Setup (Local or Managed)

```sql
CREATE DATABASE tn_self_drives;
CREATE USER tn_user WITH PASSWORD 'replace_with_strong_password';
GRANT ALL PRIVILEGES ON DATABASE tn_self_drives TO tn_user;
```

Set in `backend/.env`:
```env
DATABASE_URL=postgresql://tn_user:replace_with_strong_password@localhost:5432/tn_self_drives
```

Then re-run:
```powershell
python manage.py migrate
python manage.py seed_tn_data
```

---

## Testing

```powershell
# Backend automated API tests
cd backend
.\.venv\Scripts\python.exe manage.py test

# Frontend TypeScript check + production build
cd frontend
npm run build
```

---

## Custom 3D `.glb` / `.gltf` Models

See [`frontend/public/models/README.md`](frontend/public/models/README.md). Place optimized `.glb` files inside `frontend/public/models/` and set **3D Model URL** in the Admin Dashboard (`/admin` -> Fleet -> Edit).

---

## Push to GitHub

```bash
git init
git add .
git commit -m "feat: TN Self Drives 3D car rental platform"
git branch -M main
git remote add origin https://github.com/<your-username>/tn-self-drives.git
git push -u origin main
```

---

## Deployment

### Backend (Render)
1. Push the repo to GitHub.
2. On [Render](https://render.com), create a **Blueprint** pointing to `backend/render.yaml` (or manually create a PostgreSQL DB + Python Web Service with Root Directory `backend`, Build `./build.sh`, Start `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`).
3. Add environment variables: `CORS_ALLOWED_ORIGINS`, `DJANGO_ALLOWED_HOSTS`, `TN_ADMIN_USERNAME`, `TN_ADMIN_PASSWORD`, SMTP credentials, and `DATABASE_URL` (auto-linked via Blueprint).

### Frontend (Vercel)
1. Import the repo on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Framework preset: **Vite** (`npm run build`, output `dist`).
4. Set environment variable `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`.
5. Deploy! `frontend/vercel.json` handles SPA routing and asset caching automatically.
