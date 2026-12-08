# MediSlot Clinic Appointment Booking System

**University:** CHARUSAT  
**Subject:** ITUE301 – Advanced Web Development Frameworks  
**Examination:** Open-Book Practical Examination (Set B)  
**Student Roll Number:** 24DCE101  
**Batch:** A  
**GitHub Repository:** https://github.com/Tushyapatel/itue301-exam-24DCE101-A.git

---

## 1. Objective

Design and implement a full-stack clinic appointment booking system (**MediSlot**) using React, Vite, Node.js, Express.js, and MongoDB/Mongoose with JWT authentication, role-based access control, concurrency-safe slot booking, route-based lazy loading, in-memory response caching (`node-cache`), and asynchronous event-driven reminder processing (`EventEmitter`).

---

## 2. Features

- **Patient & Doctor Authentication:** JWT-based login and patient registration (`bcrypt` password hashing, 1-hour token expiry). Public registration always assigns `patient` role.
- **Role-Based Protected Routing:** Patients access `/book` and `/my-appointments`; doctors access `/doctor`. Non-doctors are redirected from `/doctor` to `/my-appointments`.
- **Live Fee Calculation:** In-person fee equals the doctor's `consultationFee`; video consultation fee is 80% rounded to the nearest rupee, computed during render on the client and recomputed authoritatively on the server.
- **Atomic Slot Conflict Prevention:** Partial unique MongoDB index on `{ doctorId, date, timeSlot }` for active statuses prevents double booking under concurrent requests while releasing cancelled slots for re-booking.
- **Client-Side Filtering & Optimistic State Update:** Filter appointments by status and visit type without extra API requests; cancel `booked` appointments in-place without refetching the entire list.
- **Lazy Loading:** `DoctorPanel` is code-split using `React.lazy` and `Suspense` (`"Loading doctor tools…"`).
- **Caching & Invalidation:** `GET /api/v1/doctors` is cached for 60 seconds (`doctors:all`) with `X-Cache: MISS/HIT` headers and invalidated via `cache.del()` when `PATCH /api/v1/doctors/:id` updates doctor availability.
- **Event-Driven Reminders:** `AppointmentEventEmitter` emits `appointment-booked` after saving an appointment; `reminderListener` simulates an async 2-second SMS reminder without delaying the HTTP `201` response.

---

## 3. Technologies

- **Frontend:** React 18, Vite 6, React Router DOM 6, JavaScript, CSS, React Context API, `React.lazy`, `Suspense`, Fetch API
- **Backend:** Node.js, Express.js, Mongoose 8, MongoDB, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `EventEmitter`, `cors`, `dotenv`

---

## 4. Folder Structure

```text
MediSlot/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── scripts/
│   │   ├── seedDoctors.js
│   │   └── seedDoctorUser.js
│   ├── utils/
│   │   └── cache.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── screenshots/
├── README.md
├── .gitignore
└── 24DCE101_SetB_Report.pdf
```

---

## 5. Installation & Environment Setup

### Backend Installation
```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/medislot?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret
```

### Frontend Installation
```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000
```

---

## 6. MongoDB Atlas Connection Steps

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with read/write privileges.
3. Under **Network Access**, add your IP address (or `0.0.0.0/0` for development).
4. Click **Connect -> Drivers**, copy the Node.js connection string, replace `<username>` and `<password>`, and set it as `MONGO_URI` in `backend/.env`.

---

## 7. Database Collections & Schemas

1. **User (`users`)**: `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`), `phone` (required, 10-digit regex `/^\d{10}$/`), `role` (`patient | doctor | admin`, default `patient`), `{ timestamps: true }`.
2. **Doctor (`doctors`)**: `name` (required), `specialization` (required), `consultationFee` (required, min `100`, max `5000`), `isAvailable` (Boolean, default `true`), `{ timestamps: true }`.
3. **Appointment (`appointments`)**: `appointmentNo` (required, unique), `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date` (Date), `timeSlot` (enum `09:00`–`12:30`), `visitType` (`in-person | video`), `fee` (min `0`), `status` (`booked | checked-in | in-consultation | completed | cancelled`), `{ timestamps: true }`.
   - Indexes: `{ doctorId: 1, date: 1, timeSlot: 1 }` (partial unique for active statuses) and `{ patientId: 1, date: -1 }`.

---

## 8. Doctor Seed & Execution Commands

### Seed Doctors (and Doctor Account)
```bash
cd backend
node scripts/seedDoctors.js
node scripts/seedDoctorUser.js
```

### Run Backend
```bash
cd backend
node server.js
# or
npm start
```

### Run Frontend
```bash
cd frontend
npm run dev
```

---

## 9. API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new patient (forces `role: 'patient'`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1h JWT |
| `GET` | `/api/v1/doctors` | Public | List doctors (60s `node-cache`, `X-Cache: HIT/MISS`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Update doctor availability/fee and invalidate cache |
| `POST` | `/api/v1/appointments` | Patient | Book appointment (server fee, conflict check, EventEmitter) |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments newest first |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel a `booked` appointment |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status (`booked -> checked-in -> in-consultation -> completed`) |

---

## 10. Authentication, Middleware, Fee & Conflict Logic

- **Authentication:** `bcrypt` hashes passwords with 10 salt rounds; `jsonwebtoken` signs `{ id, role }` with `JWT_SECRET` and `1h` expiration.
- **Middleware:**
  - `requestLogger`: Logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` on `res.on('finish')`.
  - `authGuard`: Validates `Authorization: Bearer <token>` and attaches `req.user = { id, role }`.
  - `authorize(...roles)`: Returns `403` when `req.user.role` is not permitted.
  - `validateAppointment`: Validates `doctorId` ObjectId, non-past `date`, allowed `timeSlot`, and `visitType` before database access.
  - `errorHandler`: Maps `ValidationError` (`400`), duplicate key `11000` (`409`), `CastError` (`400`), and unknown routes (`404`) to `{ success: false, message }` without exposing stack traces.
- **Fee Calculation Rule:** `in-person` = `consultationFee`; `video` = `Math.round(consultationFee * 0.8)`. Client-supplied fees are ignored.
- **Appointment Conflict Prevention:** Uses a MongoDB partial unique index on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] } }`. Concurrent bookings fail atomically with `11000` (`409 Conflict`), while `cancelled` appointments are excluded from the index so slots can be re-booked.

---

## 11. Richardson Maturity Model

**Level Reached:** **Level 2 (HTTP Verbs & Status Codes)**  
The API exposes distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses semantically appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia links in responses.

---

## 12. Frontend Bundle Size Comparison (Lazy Loading)

| Build Stage | Main JS Bundle | Main JS (Gzip) | Separate `DoctorPanel` Chunk |
| :--- | :--- | :--- | :--- |
| **Before `React.lazy`** | `183.77 kB` (`index-CS-JY9w3.js`) | `58.89 kB` | None |
| **After `React.lazy`** | `182.73 kB` (`index-BdPJ1mLv.js`) | `59.01 kB` | `2.45 kB` (`DoctorPanel-CVShGDVS.js`, gzip `1.08 kB`) |

---

## 13. Cache MISS/HIT Performance Measurements

Measured across 6 `GET /api/v1/doctors` requests against local MongoDB (`medislotDB`), invalidating via `PATCH /api/v1/doctors/:id` before each MISS:

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| Run 1 | `4.41 ms` | `2.20 ms` |
| Run 2 | `2.77 ms` | `2.89 ms` |
| Run 3 | `2.61 ms` | `0.96 ms` |
| **Average** | **`3.26 ms`** | **`2.01 ms`** |

Serving `doctors:all` from in-memory `node-cache` reduced average response time from `3.26 ms` to `2.01 ms` (~38% faster) by avoiding repeated MongoDB queries.

---

## 14. EventEmitter Asynchronous Processing

After `Appointment.create()` succeeds, `appointmentEvents.emit('appointment-booked', payload)` triggers `reminderListener`, which logs `[REMINDER] start` and schedules a 2-second `setTimeout` to log `[REMINDER] done` while catching any errors. Because the listener runs asynchronously, `POST /api/v1/appointments` returns HTTP `201` immediately without waiting 2 seconds.

Observed server console output:
```text
[REMINDER] start | 2026-12-08T09:07:51.916Z | appointmentNo=MS1796720871913289 | doctor=Dr. Ananya Sharma | date=2026-12-09 | slot=10:30
[POST] [/api/v1/appointments] [201] [6.05 ms]
[REMINDER] done | 2026-12-08T09:07:53.929Z | SMS reminder simulated for MS1796720871913289 (Dr. Ananya Sharma)
```

---

## 15. Three-Instance Scaling Analysis

When running three MediSlot backend instances behind a load balancer, in-process `node-cache` becomes inconsistent because each instance holds its own local cache and `cache.del()` only invalidates one instance; replacing it with a shared **Redis** cache ensures consistent reads and invalidation. Similarly, an in-process `EventEmitter` only delivers events within the originating instance and loses pending `setTimeout` reminders on crash, so it should be replaced with a durable message broker/queue such as **BullMQ (Redis)** or **RabbitMQ**. Finally, application-level `findOne` slot-clash checks race across instances, whereas **MongoDB's partial unique index** (or a distributed lock/transaction) enforces atomic uniqueness centrally, keeping all three instances stateless.

---

## 16. Screenshots & Evidence

Screenshots will be stored in `/screenshots/` once live MongoDB testing and browser DevTools captures are completed.

---

## 17. Repository

https://github.com/Tushyapatel/itue301-exam-24DCE101-A.git
