# Weather-Based Crop Advisory System

A full-stack, rule-based agricultural decision-support web application that combines live weather data with crop-specific growth stages and configurable advisory rules to deliver clear, actionable farming guidance.

Instead of forcing farmers to interpret raw forecasts from general weather apps, the system evaluates current weather conditions against transparent rules stored in MongoDB and reports exactly which conditions triggered, why they matter for the selected crop and stage, and what action to consider.

> **Note:** This is a deterministic rule-based decision-support system, not an AI/ML prediction model. All advisories are provided as general guidance and do not replace professional agricultural advice.

---

## How It Works

```text
Farmer registers / logs in
        │
        ▼
Selects farming location (Open-Meteo Geocoding API)
        │
        ▼
Selects crop & growth stage (managed in MongoDB)
        │
        ▼
Backend fetches & validates live weather (Open-Meteo Forecast API)
        │
        ├── Valid weather data ──► Evaluates active rules (R01–R04 + custom)
        │                          Calculates overall severity & crop context
        │
        └── Missing / invalid  ──► Triggers R05 only
                                   Suppresses weather-based advice
        │
        ▼
Saves snapshot + result to Advisory History and displays to farmer
```

1. **Location & Weather Retrieval:** The farmer searches a city, town, or district via the Open-Meteo Geocoding API and saves coordinates. The backend fetches current observations and a 7-day forecast from Open-Meteo (no API key required) and caches responses briefly (5 minutes) to avoid redundant provider calls.
2. **Rule Evaluation:** The backend advisory engine (`backend/services/advisoryEngine.js`) loads all active rules from MongoDB, verifies weather data validity, and evaluates each applicable rule against the crop and growth stage. Missing weather fields are never treated as satisfied conditions.
3. **Transparent Output:** Each triggered advisory includes its rule ID, detected condition, recommended action, plain-language reason, severity level (`Low`, `Moderate`, or `High`), timestamp, and disclaimer.
4. **History & Administration:** Every evaluation is stored in MongoDB with its weather snapshot so farmers can review past guidance. Administrators can manage the crop catalog, edit rule thresholds, add custom rules, and toggle rules on or off without changing code.

---

## Features

### Farmer Portal
- Secure registration, login, and profile management (JWT authentication with bcrypt hashing).
- Location search with coordinate persistence via Open-Meteo Geocoding.
- Live weather dashboard showing temperature, feels-like temperature, humidity, wind speed, rain probability, precipitation, WMO conditions, and interactive charts (Recharts).
- 7-day weather forecast with manual refresh and last-updated timestamp.
- Crop & growth-stage advisory generator supporting 8 seeded crops (`Wheat`, `Rice`, `Maize`, `Cotton`, `Sugarcane`, `Tomato`, `Potato`, `Mustard`) across 6 stages (`Sowing`, `Germination`, `Vegetative`, `Flowering`, `Maturity`, `Harvesting`).
- Safe data-unavailable fallback (**R05**) — never displays fabricated live weather data.
- Paginated Advisory History with severity filtering and full detail modal.

### Administrator Console
- Separate role-restricted admin portal enforced by server-side JWT + RBAC middleware.
- Dashboard overview with farmer, crop, rule, and advisory counts plus recent activity.
- View registered farmers and inspect their location, preferred crop, and advisory logs.
- Full crop CRUD with safe deletion (crops referenced in advisory history are deactivated instead of permanently deleted).
- Full advisory rule management: create custom rules, edit thresholds/conditions/severities, and activate/deactivate rules (core rules **R01–R05** are protected from accidental deletion).
- System-wide advisory audit log with severity filtering.

---

## Advisory Rules

All rules live in MongoDB and only active rules are evaluated. Thresholds shown below are configurable defaults editable from the Admin Console.

| Rule ID | Condition | Default Threshold | Recommended Action | Severity |
| --- | --- | --- | --- | --- |
| **R01** | High probability of rain | Rain probability ≥ 70% | Consider postponing irrigation when immediate watering is not required. | High |
| **R02** | Strong or unsuitable wind | Wind speed ≥ 20 km/h | Avoid pesticide or fertilizer spraying during unsuitable wind conditions. | High |
| **R03** | Very high temperature | Temperature ≥ 35 °C | Check soil moisture and irrigation requirements more frequently. | Moderate |
| **R04** | High humidity with wet conditions | Humidity ≥ 80% AND (rain prob ≥ 50%, precipitation > 0, or wet weather code) | Increase attention to weather-related crop risks. | Moderate |
| **R05** | Weather data unavailable | Missing/invalid weather data or API failure | Show a data-unavailable message and do not generate weather-based advice. | High |

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 3, React Router DOM 6, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express 4, MongoDB, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **External APIs:** Open-Meteo Geocoding API & Open-Meteo Forecast API
- **Testing:** Jest, Supertest, React Testing Library, built-in Node load test script, k6 script

All application code uses **JavaScript with ES modules**.

---

## Project Structure

```text
Crop Advisory/
├── backend/
│   ├── config/          # Environment loader & MongoDB connection
│   ├── controllers/     # Route handlers (auth, weather, crops, advisory, admin)
│   ├── middleware/      # JWT verification, RBAC, rate limiting, error handler
│   ├── models/          # Mongoose schemas (User, Crop, AdvisoryRule, AdvisoryHistory)
│   ├── routes/          # Express API routers
│   ├── services/        # Open-Meteo integration & rule-based advisory engine
│   ├── utils/           # Validators, WMO weather codes, errors, DB seed script
│   ├── tests/           # Unit, white-box/BVA, integration, and load tests
│   ├── app.js           # Express application setup
│   ├── server.js        # Entry point (DB connection + server listen)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI and dashboard components
│   │   ├── context/     # AuthContext & ToastContext
│   │   ├── layouts/     # Farmer and Admin shell layouts
│   │   ├── pages/       # Landing, auth, farmer, and admin pages
│   │   ├── services/    # Axios API clients
│   │   ├── utils/       # Date/severity formatters & weather icon mapping
│   │   ├── __tests__/   # React Testing Library tests
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- MongoDB running locally or a MongoDB Atlas connection string

### 1. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment Variables

Copy the example file and fill in your values:

```bash
cd backend
cp .env.example .env
```

Key variables in `backend/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend server port (default `5000`) |
| `MONGODB_URI` | MongoDB connection string for the application |
| `MONGODB_TEST_URI` | Isolated MongoDB database used by integration tests |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Initial administrator account created by `npm run seed` |
| `SEED_DEMO_FARMER`, `DEMO_FARMER_*` | Optional demo farmer account seeded when `SEED_DEMO_FARMER=true` |

Frontend uses Vite's dev proxy for `/api` automatically; set `VITE_API_BASE_URL` in `frontend/.env` only when deploying to a separate domain.

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This idempotently creates the 8 default crops, 5 advisory rules (`R01`–`R05`), the configured admin account, and (if enabled) the demo farmer account.

### 4. Run Locally

Open two terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend App (http://localhost:5173)
cd frontend
npm run dev
```

For a production frontend bundle:

```bash
cd frontend
npm run build
```

---

## API Overview

Base path: `/api`

| Area | Endpoints |
| --- | --- |
| Health | `GET /health` |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/profile` |
| Weather *(auth)* | `GET /weather/search?q=`, `GET /weather/current?lat=&lon=`, `GET /weather/forecast?lat=&lon=` |
| Crops | `GET /crops`, `GET /crops/:id` |
| Advisory *(auth)* | `POST /advisory/generate`, `GET /advisory/history`, `GET /advisory/:id` |
| Admin *(admin role)* | `GET /admin/dashboard`, `GET /admin/users`, `GET /admin/users/:id`, `GET/POST/PUT/DELETE /admin/crops`, `GET/POST/PUT/DELETE /admin/rules`, `GET /admin/history` |

---

## Running Tests

```bash
# Backend — Unit, white-box, boundary-value, and integration tests
cd backend
npm test

# Backend — Individual suites or coverage
npm run test:unit
npm run test:integration
npm run test:coverage

# Backend — Concurrent performance test (requires running backend)
npm run test:perf

# Frontend — React Testing Library tests
cd frontend
npm test -- --watchAll=false
```

A k6 load-testing script is also included at `backend/tests/performance/load-test.k6.js`.

---

## Security & Limitations

- Passwords are stored as bcrypt hashes; secrets live strictly in `.env` files (never exposed to frontend code).
- Repeated failed logins (5 consecutive attempts) temporarily lock the account for 10 minutes.
- Rate limiting protects authentication (`30 req / 15 min`) and general API endpoints (`300 req / 15 min`).
- Admin routes enforce server-side role verification; public signup always assigns the `farmer` role.
- Live weather availability depends on the external Open-Meteo service, and forecasts are inherently probabilistic.
- Default advisory thresholds are configurable starter values and are not agronomically certified for every region or soil condition.
