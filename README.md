# AK Fitness — Gym Management System

**A full-stack, bilingual gym management application built with the MERN stack.**

AK Fitness helps gym owners manage members, membership plans, attendance and fee payments from one place. Members can sign in using their mobile number and view their own membership details, gym visits, outstanding fees and payment receipts.

The application supports English and Hindi, light and dark themes, and responsive layouts for desktop and mobile devices.

## Live Demo

| Service | Link |
| --- | --- |
| Frontend (Vercel) | [ak-fitness-tau.vercel.app](https://ak-fitness-tau.vercel.app) |
| Backend (Render) | [ak-fitness-api.onrender.com](https://ak-fitness-api.onrender.com) |
| API health check | [Backend health](https://ak-fitness-api.onrender.com/api/health) |
| Repository | [PrabhatA77/AK-Fitness](https://github.com/PrabhatA77/AK-Fitness) |

> Authentication requires a mobile number and OTP. Do not publish real account credentials or OTPs in this repository. The deployed service may take longer to respond after inactivity if it is hosted on a free Render instance.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [User Roles](#user-roles)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [How the Application Works](#how-the-application-works)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Database Design](#database-design)
- [Security and Data Integrity](#security-and-data-integrity)
- [Localization](#localization)
- [Deployment](#deployment)
- [Testing and Troubleshooting](#testing-and-troubleshooting)
- [Future Enhancements](#future-enhancements)
- [Author](#author)

## Project Overview

Managing a gym manually can become difficult as the number of members increases. Paper registers and separate spreadsheets make it harder to track membership expiry, daily attendance and outstanding fees.

AK Fitness brings these tasks together in a web application. The management dashboard helps gym owners and authorized staff maintain records, while the member dashboard gives members access to their personal information without exposing other members' records.

The goal is to provide a practical, easy-to-use digital system for day-to-day gym operations, rather than just a promotional gym website.

## Features

### Public Website and Authentication

- Responsive gym landing page with program, membership and contact sections.
- Mobile-number-based signup and login using a six-digit OTP instead of a password.
- SMS delivery through TextBee, with a console-based OTP mode for local development.
- OTP expiry, resend cooldown, request limits and verification attempt limits.
- JWT access tokens, rotating refresh tokens and session restoration on page reload.
- Protected pages based on the authenticated user's role.

### Management Dashboard

- Overview of total registered members, active memberships and daily attendance.
- Monthly revenue and financial statistics for the owner.
- Quick actions for adding members, recording attendance and collecting fees.
- Searchable and paginated records with loading, empty and error states.

### Member Management

- Create, view, search and update member records.
- Store contact details, joining date, fitness goals, height, weight and emergency contacts.
- Filter active and inactive accounts.
- Owner-only activation and deactivation of member accounts.
- Keep account activation separate from membership validity.

### Membership Management

- Owner-controlled membership plans with a name, duration, price, description and features.
- Assign a plan to a member and renew an existing membership.
- Track active, expired and upcoming membership periods.
- Preserve historical plan names, prices and membership dates.
- Display remaining days, membership history and payment balances.
- Schedule early renewals after the current period ends, avoiding overlapping active periods.

### Attendance Management

- Record member check-in and check-out.
- Require an active account and a currently valid membership for check-in.
- Prevent duplicate check-ins on the same Indian Standard Time (IST) calendar day.
- Calculate session duration using entry and exit timestamps.
- Filter attendance records by date, member and attendance status.
- Show daily and monthly visit statistics and a personal attendance calendar.

### Payment Management

- Record payments that have already been received by gym staff.
- Support cash, UPI, card and bank transfer as payment-recording methods.
- Accept full and partial payments and calculate the remaining outstanding balance.
- Maintain payment history with unique receipt numbers and transaction references for non-cash methods.
- Generate printable payment acknowledgments using the browser's print / Save as PDF feature.
- Use MongoDB transactions and unique request IDs to protect against inconsistent balances and duplicate payment recording during retries.
- Restrict overall revenue statistics to the owner.

**Important:** This is a fee-recording system, not an online payment gateway. Selecting UPI or card does not initiate a payment or transfer money.

### Member Dashboard

- View current membership, validity and renewal history.
- Track personal attendance, check-in history and completed sessions.
- View outstanding membership fees, previous payments and printable receipts.
- Switch between English and Hindi and light and dark themes.

### User Experience

- Responsive dashboard with desktop sidebar and mobile navigation.
- Reusable React components and consistent styling.
- Motion animations with reduced-motion support.
- Saved theme and language preferences.
- Bilingual forms, status labels, validation messages and supported API errors.

## User Roles

| Capability | Owner | Staff | Member |
| --- | :---: | :---: | :---: |
| Access management dashboard | Yes | Yes | No |
| Create and edit member records | Yes | Yes | No |
| Activate/deactivate member accounts | Yes | No | No |
| View membership plans | Yes | Yes | Yes (API) |
| Create/edit/enable/disable membership plans | Yes | No | No |
| Assign and renew memberships | Yes | Yes | No |
| Record attendance | Yes | Yes | No |
| Record received payments | Yes | Yes | No |
| View overall financial statistics | Yes | No | No |
| Access personal member dashboard, attendance and fees | No | No | Yes |

Public signup creates a **member** account. The initial owner is configured with the administrator seed script. Staff permissions are supported in the backend and dashboard; a dedicated staff-management interface is not part of this version.

## Technology Stack

| Layer | Technologies | Purpose |
| --- | --- | --- |
| Frontend | React, Vite, JavaScript | User interface and frontend development/build tooling |
| Styling | Tailwind CSS | Responsive layouts and theme styling |
| Icons and animation | Lucide React, Motion | Icons, transitions and interaction feedback |
| Routing | React Router | Public and role-protected pages |
| State management | Zustand | Authentication, member data and theme state |
| HTTP client | Axios | API calls and token refresh handling |
| Localization | i18next, react-i18next | English and Hindi translations |
| Backend | Node.js, Express | REST API and application logic |
| Database | MongoDB, Mongoose | Data storage, schemas, validation and transactions |
| Authentication | JWT, HTTP-only cookies, Node.js Crypto | OTP verification and session management |
| SMS | TextBee | Mobile OTP delivery |
| Hosting | Vercel, Render, MongoDB Atlas | Frontend, backend and cloud database |

## System Architecture

The frontend and backend are separate applications in one Git repository.

```mermaid
flowchart TD
    U[Owner / Staff / Member] --> F[React Frontend - Vercel]
    F -->|Same-origin /api requests| R[Vercel API Rewrite]
    R --> B[Express Backend - Render]
    B --> M[(MongoDB Atlas)]
    B -->|OTP SMS request| T[TextBee Gateway]
    T -->|SMS| U
```

The React frontend sends requests using Axios. Express checks authentication and permissions, validates inputs and performs database operations through Mongoose. The response is returned as JSON and displayed in the appropriate dashboard.

In production, Vercel forwards `/api/*` requests to Render. This keeps browser API requests on the frontend origin and supports the existing HTTP-only refresh cookie design. The backend keeps sensitive API responses marked `private, no-store`.

## How the Application Works

### 1. OTP Authentication

1. The user enters a valid Indian mobile number (and name for signup).
2. The frontend requests an OTP from the backend.
3. The server generates a six-digit code, stores a keyed hash, and sends the code through TextBee or prints it in development mode.
4. The user enters the code. The server validates expiry, attempts and purpose, then consumes a valid OTP.
5. The backend returns an access token and sets an HTTP-only refresh cookie.
6. The frontend stores the access token in memory and opens the appropriate dashboard. `refreshSession()` restores or refreshes the session when needed.

### 2. Membership and Attendance

A manager creates a member record and assigns an available membership plan. The backend saves a membership period with start and end dates, duration and price. When a member visits the gym, the manager records a check-in. The server verifies membership eligibility and prevents another check-in for the same IST day. A check-out completes the session and records its duration.

### 3. Fee Recording

A manager selects an outstanding membership balance, enters the amount received, chooses the method and confirms the payment. The backend's `recordPayment()` function writes the payment record and updates the corresponding membership period in one transaction. The member can later view or print the receipt. A repeated request with the same ID and matching information can recover the existing payment rather than recording it twice.

## Project Structure

```text
AK-Fitness/
├── Client/                         # React frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/                  # Logos and images
│   │   ├── components/              # Reusable UI and feature components
│   │   ├── config/                  # Dashboard navigation
│   │   ├── hooks/                   # Shared data-fetching hooks
│   │   ├── i18n/                    # English and Hindi translation resources
│   │   ├── layouts/                 # Public, auth and dashboard layouts
│   │   ├── pages/                   # Public, authentication and dashboard pages
│   │   ├── routes/                  # React Router and route guards
│   │   ├── services/                # Axios configuration and API services
│   │   ├── store/                   # Zustand stores
│   │   ├── utils/                   # Formatting, error translation and animation
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json                  # API proxy and SPA rewrites
├── Server/                         # Express backend
│   ├── src/
│   │   ├── config/                  # Database and environment configuration
│   │   ├── controllers/             # Business logic
│   │   ├── middlewares/             # Auth, role checks and error handling
│   │   ├── models/                  # Mongoose schemas
│   │   ├── routes/                  # REST endpoints
│   │   ├── scripts/                 # Owner seeding and SMS testing
│   │   ├── services/                # OTP service
│   │   ├── utils/                   # Tokens, SMS and validation utilities
│   │   ├── app.js                   # Express application
│   │   └── index.js                 # Server startup and graceful shutdown
│   ├── .env.example
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Git and Node.js 24.x (recommended to match the deployment runtime), including npm.
- MongoDB Atlas or another MongoDB replica set. Membership payment and owner-seeding transactions require a replica set or sharded cluster, not a standalone MongoDB server.
- A TextBee API key and configured Android gateway device if real SMS OTP delivery is required. Console mode is sufficient for local development.

### 1. Clone the repository

```bash
git clone https://github.com/PrabhatA77/AK-Fitness.git
cd AK-Fitness
```

### 2. Install backend dependencies

```bash
cd Server
npm ci
```

Create `Server/.env` using `Server/.env.example` as a reference. For local development:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER/akfitness
JWT_SECRET=YOUR_RANDOM_ACCESS_TOKEN_SECRET
JWT_REFRESH_SECRET=YOUR_DIFFERENT_RANDOM_REFRESH_TOKEN_SECRET
ACCESS_TOKEN_EXPIRES=15m
CLIENT_URL=http://localhost:5173
SMS_MODE=console
TEXTBEE_API_KEY=
TEXTBEE_DEVICE_ID=
ADMIN_NAME=Owner
ADMIN_PHONE=YOUR_10_DIGIT_MOBILE_NUMBER
```

Replace placeholders with your own values. The example uses a shorter access-token lifetime; the application's default is `7d` if the variable is omitted. Generate two different random secrets by running this command twice:

```bash
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

| Variable | Description |
| --- | --- |
| `PORT` | Local Express port; Render supplies its own port |
| `NODE_ENV` | Development or production mode |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Separate secret for signing refresh tokens |
| `ACCESS_TOKEN_EXPIRES` | Access token lifetime, e.g. `15m` |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated if needed |
| `SMS_MODE` | `console` for local testing or `textbee` for SMS |
| `TEXTBEE_API_KEY` | SMS gateway API key; required in TextBee mode |
| `TEXTBEE_DEVICE_ID` | Gateway device ID, when needed by the configuration |
| `ADMIN_NAME` | Owner name used by the seed script |
| `ADMIN_PHONE` | Owner's valid 10-digit Indian mobile number, used by the seed script |

Never commit `.env` files, real credentials or JWT secrets. Only commit environment templates containing safe placeholders.

### 3. Create the owner account

From `Server/`, after configuring the database and the `ADMIN_*` variables:

```bash
npm run seed
```

The script at `Server/src/scripts/seedAdmin.js` creates or promotes the specified account to owner. If that number is already the owner, it leaves the account unchanged. **Using a different number when an owner already exists transfers ownership and demotes the previous owner.** Use this command only against a database you intend to administer.

### 4. Start the backend

```bash
npm run dev
```

Backend: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

Expected response:

```json
{
  "success": true,
  "status": "ok"
}
```

With `SMS_MODE=console`, the OTP is printed in the backend terminal when a valid request generates a code. For real SMS, set `SMS_MODE=textbee` and supply your gateway credentials.

### 5. Install and start the frontend

Open a second terminal from the repository root:

```bash
cd Client
npm ci
```

Create `Client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Start Vite:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. Sign in with the seeded owner number to access management features, or sign up with a different valid mobile number for a member account.

### Available npm commands

| Directory | Command | Purpose |
| --- | --- | --- |
| `Server` | `npm run dev` | Start backend with Nodemon |
| `Server` | `npm start` | Start backend with Node.js |
| `Server` | `npm run seed` | Configure the owner account |
| `Client` | `npm run dev` | Start Vite development server |
| `Client` | `npm run build` | Generate production build in `dist/` |
| `Client` | `npm run preview` | Preview the production build locally |
| `Client` | `npm run lint` | Check frontend source with ESLint |

## API Reference

Base URL for local development: `http://localhost:5000/api`

Production browser API: `https://ak-fitness-tau.vercel.app/api`

Protected endpoints require a valid `Authorization: Bearer <access_token>` header. Refresh and logout use the refresh cookie. The backend enforces role restrictions independently of the frontend.

All endpoint paths below are relative to `/api`.

### Authentication

| Method | Endpoint | Access / purpose |
| --- | --- | --- |
| GET | `/health` | Public service health check |
| POST | `/auth/signup/request-otp` | Public — request signup OTP |
| POST | `/auth/signup/verify` | Public — verify OTP and create member |
| POST | `/auth/login/request-otp` | Public — request login OTP |
| POST | `/auth/login/verify` | Public — verify OTP and sign in |
| POST | `/auth/refresh` | Refresh cookie — rotate session tokens |
| POST | `/auth/logout` | Revoke refresh token and clear cookie |
| GET | `/auth/me` | Authenticated — current account |

### Members

| Method | Endpoint | Access / purpose |
| --- | --- | --- |
| GET | `/members` | Owner, staff — list/search members |
| POST | `/members` | Owner, staff — create member |
| GET | `/members/stats` | Owner, staff — member statistics |
| GET | `/members/:id` | Owner, staff — member details |
| PATCH | `/members/:id` | Owner, staff — update member |
| PATCH | `/members/:id/status` | Owner — activate/deactivate account |
| GET | `/members/me` | Member — own profile |
| PATCH | `/members/me` | Member — update own allowed profile fields |

### Membership Plans and Memberships

| Method | Endpoint | Access / purpose |
| --- | --- | --- |
| GET | `/membership-plans` | Authenticated — available plans |
| POST | `/membership-plans` | Owner — create plan |
| PATCH | `/membership-plans/:id` | Owner — update plan |
| PATCH | `/membership-plans/:id/status` | Owner — enable/disable plan |
| GET | `/memberships` | Owner, staff — list memberships |
| POST | `/memberships` | Owner, staff — assign membership |
| GET | `/memberships/stats` | Owner, staff — membership statistics |
| GET | `/memberships/:memberId` | Owner, staff — member's membership |
| POST | `/memberships/:memberId/renew` | Owner, staff — renew membership |
| GET | `/memberships/me` | Member — own membership history |

### Attendance

| Method | Endpoint | Access / purpose |
| --- | --- | --- |
| GET | `/attendance` | Owner, staff — attendance records |
| GET | `/attendance/stats` | Owner, staff — attendance statistics |
| POST | `/attendance/check-in` | Owner, staff — record check-in |
| PATCH | `/attendance/:id/check-out` | Owner, staff — record check-out |
| GET | `/attendance/me` | Member — personal attendance |
| GET | `/attendance/me/stats` | Member — personal statistics |

### Payments

| Method | Endpoint | Access / purpose |
| --- | --- | --- |
| GET | `/payments` | Owner, staff — payment history |
| POST | `/payments` | Owner, staff — record received payment |
| GET | `/payments/dues` | Owner, staff — membership balances |
| GET | `/payments/stats` | Owner — financial statistics |
| GET | `/payments/:id` | Authenticated — receipt (members can access only their own) |
| GET | `/payments/me` | Member — personal payment history |
| GET | `/payments/me/dues` | Member — personal outstanding balances |

## Database Design

The Mongoose models are defined in `Server/src/models/`.

| Model | Responsibility |
| --- | --- |
| `User` | Mobile number, name, role, account status and stored refresh token hashes |
| `Otp` | OTP hash, phone, purpose, expiry and attempts |
| `Member` | Member-specific profile and contact information linked to a user |
| `MembershipPlan` | Plan name, duration, price, features and availability |
| `Membership` | Member's membership periods, historical plan details and paid amounts |
| `Attendance` | Member visit dates, check-in/out timestamps and related membership period |
| `Payment` | Receipt number, request ID, member, membership period, amount, method and balance snapshots |

Money is stored as integer **paise** to avoid floating-point rounding errors in rupee calculations. Membership and attendance date boundaries are calculated using IST. Each membership can contain multiple historical periods, and payments refer to the period they belong to.

## Security and Data Integrity

The application includes the following safeguards:

- OTP hashes are bound to phone number and purpose; codes expire after five minutes and have limited verification attempts.
- A resend cooldown and IP/phone-based rate limiting reduce repeated OTP requests.
- Access tokens are kept in memory; refresh tokens are stored in HTTP-only cookies and rotated on refresh. Production cookies are marked Secure.
- `protect()` and `restrictTo()` in `Server/src/middlewares/auth.js` enforce authenticated access and role permissions.
- Input validation and unique database indexes help prevent invalid or duplicate records.
- Payment recording uses transactions and idempotency keys (unique request IDs) to keep balances consistent.
- Production mode hides unexpected server error details, restricts configured CORS origins and disables caching of API responses.

These are implemented safeguards, not a claim of a formal security audit. Production use should also include database backups, monitoring, secret rotation procedures and verification of rate limiting behind the hosting proxies.

## Localization

English and Hindi are managed by i18next in `Client/src/i18n/index.js`. The `mergeTranslations()` function combines four translation resource groups for each language: base, dashboard, members and operations.

The language preference is saved locally. React components use `useTranslation()` to update the interface; date, time and currency formatting use the appropriate locale. Known backend and authentication errors are translated through `translateErrorMessage()` in `Client/src/utils/errorMessages.js`, called by `getApiError()` in `Client/src/services/api.js`.

User-entered names, plan names and transaction references are not automatically translated. Unknown API errors may remain in English, and already-displayed errors may require retrying after changing languages.

## Deployment

### Backend — Render

Create a Node web service connected to this repository:

| Setting | Value |
| --- | --- |
| Branch | `main` |
| Root directory | `Server` |
| Build command | `npm ci` |
| Start command | `npm start` |
| Health check path | `/api/health` |

Configure the server environment variables in Render. Use `NODE_ENV=production`, `SMS_MODE=textbee`, your Atlas connection string, separate JWT secrets and your TextBee credentials. Set `CLIENT_URL=https://ak-fitness-tau.vercel.app` for the current production frontend. Allow Render to supply `PORT`, or configure the service to use port 10000.

Add the service's outbound IP ranges to the MongoDB Atlas IP access list and ensure the database user has the required permissions. If deploying your own instance, use your own frontend URL and database.

### Frontend — Vercel

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Root directory | `Client` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_API_URL=/api` |

`Client/vercel.json` forwards API requests to the deployed Render backend and serves `index.html` for React Router navigation:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://ak-fitness-api.onrender.com/api/:path*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

If you deploy your own backend, replace the rewrite destination with its URL. Keep the browser's production API base URL as `/api` for this same-origin proxy setup. Do not place database credentials, SMS keys or JWT secrets in frontend environment variables.

## Testing and Troubleshooting

Run `npm run build` and `npm run lint` from `Client/` before deploying changes. The following are suggested manual integration checks, not a report of automated test results:

- Request an OTP, sign in, refresh the dashboard, and log out.
- Verify owner-only actions and member-only data access.
- Add a member, assign a membership and test early renewal.
- Check in and out; confirm duplicate check-ins are rejected.
- Record a test partial payment and verify the balance and receipt.
- Switch languages and themes; verify mobile navigation and direct route refreshes.

Use a test database and test accounts for operations that create or change records.

| Problem | What to check |
| --- | --- |
| MongoDB connection fails on Render | Atlas IP access list, cluster status, connection string and credentials |
| OTP is not received | SMS mode, TextBee device connectivity, permissions, registered active account and rate limits |
| Login disappears after refresh | `/api` rewrite, `VITE_API_URL`, refresh cookie attributes and browser network responses |
| Frontend returns 404 on page refresh | SPA rewrite in `Client/vercel.json` |
| Translation keys appear instead of labels | Locale JSON contents and imports in `Client/src/i18n/index.js` |
| First API request times out | Backend cold start or connectivity; check service health and logs |

## Future Enhancements

The current scope covers core gym administration. Possible future additions include:

- Dedicated staff account management and expanded permission controls.
- Advanced analytics and downloadable management reports.
- Workout plans, fitness progress tracking and dedicated profile/settings screens.
- Online payment gateway integration and refund workflows.
- Membership expiry reminders, notifications and automated reporting.
- Automated integration tests, monitoring and additional production hardening.

These are proposed improvements, not features claimed to be implemented in the current release.

## Author

**Prabhat Singh Rathore**  
GitHub: [PrabhatA77](https://github.com/PrabhatA77)

Built as a full-stack project to apply MERN development, role-based authentication, database design, localization and cloud deployment to a practical gym management problem.

---

If you find this project useful, consider giving the repository a star.
