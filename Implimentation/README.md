# Weather-Based Crop Advisory System

A full-stack, rule-based agricultural decision-support web application that combines live weather data with crop-specific growth stages and configurable advisory rules to deliver clear, actionable farming guidance.

Instead of forcing farmers to interpret raw forecasts from general weather apps, the system evaluates current weather conditions against transparent rules stored in MongoDB and reports exactly which conditions triggered, why they matter for the selected crop and stage, and what action to consider.

> **Note:** This is a deterministic rule-based decision-support system, not an AI/ML prediction model. All advisories are provided as general guidance and do not replace professional agricultural advice.

---

## How It Works

```text
Farmer registers / logs in
        â”‚
        â–¼
Selects farming location (Open-Meteo Geocoding API)
        â”‚
        â–¼
Selects crop & growth stage (managed in MongoDB)
        â”‚
        â–¼
Backend fetches & validates live weather (Open-Meteo Forecast API)
        â”‚
        â”œâ”€â”€ Valid weather data â”€â”€â–º Evaluates active rules (R01â€“R04 + custom)
        â”‚                          Calculates overall severity & crop context
        â”‚
        â””â”€â”€ Missing / invalid  â”€â”€â–º Triggers R05 only
                                   Suppresses weather-based advice
        â”‚
        â–¼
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
- Safe data-unavailable fallback (**R05**) â€” never displays fabricated live weather data.
- Paginated Advisory History with severity filtering and full detail modal.

### Administrator Console
- Separate role-restricted admin portal enforced by server-side JWT + RBAC middleware.
- Dashboard overview with farmer, crop, rule, and advisory counts plus recent activity.
- View registered farmers and inspect their location, preferred crop, and advisory logs.
- Full crop CRUD with safe deletion (crops referenced in advisory history are deactivated instead of permanently deleted).
- Full advisory rule management: create custom rules, edit thresholds/conditions/severities, and activate/deactivate rules (core rules **R01â€“R05** are protected from accidental deletion).
- System-wide advisory audit log with severity filtering.

---

## Advisory Rules

All rules live in MongoDB and only active rules are evaluated. Thresholds shown below are configurable defaults editable from the Admin Console.

| Rule ID | Condition | Default Threshold | Recommended Action | Severity |
| --- | --- | --- | --- | --- |
| **R01** | High probability of rain | Rain probability â‰¥ 70% | Consider postponing irrigation when immediate watering is not required. | High |
| **R02** | Strong or unsuitable wind | Wind speed â‰¥ 20 km/h | Avoid pesticide or fertilizer spraying during unsuitable wind conditions. | High |
| **R03** | Very high temperature | Temperature â‰¥ 35 Â°C | Check soil moisture and irrigation requirements more frequently. | Moderate |
| **R04** | High humidity with wet conditions | Humidity â‰¥ 80% AND (rain prob â‰¥ 50%, precipitation > 0, or wet weather code) | Increase attention to weather-related crop risks. | Moderate |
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
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ config/          # Environment loader & MongoDB connection
â”‚   â”œâ”€â”€ controllers/     # Route handlers (auth, weather, crops, advisory, admin)
â”‚   â”œâ”€â”€ middleware/      # JWT verification, RBAC, rate limiting, error handler
â”‚   â”œâ”€â”€ models/          # Mongoose schemas (User, Crop, AdvisoryRule, AdvisoryHistory)
â”‚   â”œâ”€â”€ routes/          # Express API routers
â”‚   â”œâ”€â”€ services/        # Open-Meteo integration & rule-based advisory engine
â”‚   â”œâ”€â”€ utils/           # Validators, WMO weather codes, errors, DB seed script
â”‚   â”œâ”€â”€ tests/           # Unit, white-box/BVA, integration, and load tests
â”‚   â”œâ”€â”€ app.js           # Express application setup
â”‚   â”œâ”€â”€ server.js        # Entry point (DB connection + server listen)
â”‚   â”œâ”€â”€ .env
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ components/  # Reusable UI and dashboard components
â”‚   â”‚   â”œâ”€â”€ context/     # AuthContext & ToastContext
â”‚   â”‚   â”œâ”€â”€ layouts/     # Farmer and Admin shell layouts
â”‚   â”‚   â”œâ”€â”€ pages/       # Landing, auth, farmer, and admin pages
â”‚   â”‚   â”œâ”€â”€ services/    # Axios API clients
â”‚   â”‚   â”œâ”€â”€ utils/       # Date/severity formatters & weather icon mapping
â”‚   â”‚   â”œâ”€â”€ __tests__/   # React Testing Library tests
â”‚   â”‚   â”œâ”€â”€ App.jsx
â”‚   â”‚   â””â”€â”€ main.jsx
â”‚   â”œâ”€â”€ .env
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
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

Edit `backend/.env` and replace the placeholder values with your local credentials:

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

This idempotently creates the 8 default crops, 5 advisory rules (`R01`â€“`R05`), the configured admin account, and (if enabled) the demo farmer account.

### 4. Run Locally

Open two terminals:

```bash
# Terminal 1 â€” Backend API (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 â€” Frontend App (http://localhost:5173)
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
# Backend â€” Unit, white-box, boundary-value, and integration tests
cd backend
npm test

# Backend â€” Individual suites or coverage
npm run test:unit
npm run test:integration
npm run test:coverage

# Backend â€” Concurrent performance test (requires running backend)
npm run test:perf

# Frontend â€” React Testing Library tests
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
