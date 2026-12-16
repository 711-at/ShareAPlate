# ShareAPlate — Food-Sharing & Food-Waste-Reduction Platform

> **"Share Food. Spread Happiness. Reduce Waste."**

ShareAPlate is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed to reduce food waste by connecting surplus food donors (individuals, restaurants, caterers, and bakeries) with people and organizations in need (NGOs, shelters, volunteers, and community receivers).

---

## 1. Problem Statement

Every day, large quantities of fresh, edible surplus food from restaurants, events, bakeries, and households go unconsumed and are discarded, while nearby shelters and underprivileged communities face food insecurity. Without a centralized, real-time coordination platform that enforces food safety windows and pickup tracking, surplus food cannot reach people in time.

---

## 2. Project Objectives

- Provide an intuitive, trustworthy platform for donors to publish surplus food listings with preparation and expiry timestamps.
- Enable receivers and NGOs to search, filter, and request available food donations in real time.
- Enforce food safety automatically by preventing expired donations from being requested.
- Support strict role-based access control (**Donor**, **Receiver**, and **Admin**) backed by JWT authentication and encrypted passwords.
- Provide personalized dashboards and an Admin console to monitor users, donations, requests, and platform impact metrics.

---

## 3. Technology Stack

### Frontend
- **React.js (Vite)** — Component-based UI
- **React Router DOM** — Client-side routing and protected routes
- **Axios** — HTTP client with JWT interceptor
- **Lucide React** — Modern icon system
- **React Toastify** — Real-time toast notifications
- **HTML5 & CSS3** — Custom responsive design system (`Poppins` & `Inter`)

### Backend
- **Node.js & Express.js** — RESTful API architecture
- **JWT (jsonwebtoken)** — Stateless authentication
- **bcryptjs** — Password hashing
- **Multer** — Multipart food image upload handling
- **dotenv, cors, morgan** — Environment config, CORS, and HTTP logging

### Database
- **MongoDB & Mongoose** — Schema modeling, validation, indexes, and relational `ObjectId` references

---

## 4. Main Features

- **Landing Page:** Hero banner, live database statistics, How It Works, Featured Donations, Why Choose ShareAPlate, Impact summary, Testimonials, and Footer.
- **Authentication & RBAC:** Registration (`Donor` / `Receiver`), login, logout, password hashing, JWT verification, and role-protected routes.
- **Personalized User Dashboard:** Summary metrics (total donations/requests, active listings, pending/completed requests, meals shared), recent activity feed, and role-specific quick actions.
- **Donate Food & Management (Donor):** Create, edit, and delete donations with image upload, preparation & best-before validation, and incoming request approval (`Accept`, `Reject`, `Mark Completed`).
- **Available Food Discovery:** Search by keyword, filter by category, city, and availability status, and sort by newest, expiring soonest, or servings.
- **Food Details & Safe Requesting (Receiver):** Full pickup info, donor contact, freshness countdown, self-request prevention, duplicate active request prevention, and automatic expiry blocking.
- **My Requests Tracking (Receiver):** View request status (`Pending`, `Accepted`, `Rejected`, `Completed`, `Cancelled`) and cancel active requests.
- **Admin Dashboard:** Platform KPIs, recent activity feed, user management (activate/suspend/delete), donation moderation, and request oversight.

---

## 5. Project Folder Structure

```text
ShareAPlate/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/             # Local SVG illustrations & fallback images
│   │   ├── components/         # Navbar, Footer, FoodCard, StatCard, ConfirmDialog, etc.
│   │   ├── context/            # AuthContext for JWT & user state
│   │   ├── hooks/              # useAuth custom hook
│   │   ├── layouts/            # DashboardLayout with responsive sidebar
│   │   ├── pages/              # Home, Login, Register, Dashboard, DonateFood, etc.
│   │   ├── services/           # Axios API client & endpoint wrappers
│   │   ├── utils/              # Date, badge, and image URL formatters
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js               # Mongoose MongoDB connection
│   ├── controllers/            # auth, user, donation, request, admin, public
│   ├── middleware/             # JWT protect/authorize, Multer upload, error handler
│   ├── models/                 # User, FoodDonation, FoodRequest, ActivityLog
│   ├── routes/                 # Express route modules
│   ├── uploads/                # Uploaded food images & sample assets
│   ├── utils/                  # generateToken, activityHelpers, seedData
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── .gitignore
├── package.json
└── README.md
```

---

## 6. Database Collections (MongoDB + Mongoose)

1. **`users`** (`User` model): `fullName`, `email` (unique), `phone`, `password` (hashed), `role` (`donor` | `receiver` | `admin`), `location`, `organizationName`, `isActive`, `isSampleData`, `timestamps`.
2. **`fooddonations`** (`FoodDonation` model): `donor` (ref `User`), `foodName`, `category`, `description`, `image`, `quantity`, `servings`, `preparationDate`, `expiryDate`, `pickupAddress`, `city`, `contactInfo`, `pickupInstructions`, `status` (`Available` | `Reserved` | `Completed` | `Expired` | `Cancelled`), `isSampleData`, `timestamps`.
3. **`foodrequests`** (`FoodRequest` model): `donation` (ref `FoodDonation`), `receiver` (ref `User`), `donor` (ref `User`), `requestedServings`, `message`, `pickupTime`, `status` (`Pending` | `Accepted` | `Rejected` | `Completed` | `Cancelled`), `donorNote`, `isSampleData`, `timestamps`.
4. **`activitylogs`** (`ActivityLog` model): `user` (ref `User`), `action`, `message`, `targetType`, `targetId`, `timestamps`.

---

## 7. REST API Documentation

| Module | Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| Public | `GET` | `/api/health` | Public | Health check |
| Public | `GET` | `/api/public/stats` | Public | Landing statistics & featured donations |
| Auth | `POST` | `/api/auth/register` | Public | Register Donor or Receiver |
| Auth | `POST` | `/api/auth/login` | Public | Authenticate user & get JWT |
| Auth | `GET` | `/api/auth/me` | Private | Get authenticated user details |
| Users | `GET` | `/api/users/profile` | Private | Get user profile |
| Users | `PUT` | `/api/users/profile` | Private | Update profile & password |
| Users | `GET` | `/api/users/dashboard` | Private | Get role-based dashboard stats & activity |
| Donations | `GET` | `/api/donations` | Public | List donations (search, filter, sort, paginate) |
| Donations | `GET` | `/api/donations/my` | Donor / Admin | Get donations created by current user |
| Donations | `GET` | `/api/donations/:id` | Public | Get single donation details |
| Donations | `POST` | `/api/donations` | Donor / Admin | Create food donation (supports image upload) |
| Donations | `PUT` | `/api/donations/:id` | Owner / Admin | Update donation |
| Donations | `DELETE` | `/api/donations/:id` | Owner / Admin | Delete donation & linked requests |
| Requests | `POST` | `/api/requests` | Receiver | Request an available food donation |
| Requests | `GET` | `/api/requests/my` | Receiver / Admin | Get requests submitted by current user |
| Requests | `GET` | `/api/requests/incoming` | Donor / Admin | Get incoming requests for donor's listings |
| Requests | `GET` | `/api/requests/donation/:donationId` | Owner / Admin | Get requests for a specific donation |
| Requests | `PUT` | `/api/requests/:id/status` | Owner / Admin | Accept, Reject, or Complete a request |
| Requests | `PUT` | `/api/requests/:id/cancel` | Receiver / Admin | Cancel own pending/accepted request |
| Admin | `GET` | `/api/admin/stats` | Admin | Platform metrics & recent activity |
| Admin | `GET` | `/api/admin/users` | Admin | List/search all users |
| Admin | `PUT` | `/api/admin/users/:id` | Admin | Activate/suspend user or change role |
| Admin | `DELETE` | `/api/admin/users/:id` | Admin | Delete user & associated data |
| Admin | `GET` | `/api/admin/donations` | Admin | View all donations across platform |
| Admin | `DELETE` | `/api/admin/donations/:id` | Admin | Remove inappropriate donation |
| Admin | `GET` | `/api/admin/requests` | Admin | View all requests across platform |
| Admin | `PUT` | `/api/admin/requests/:id/status` | Admin | Update request status |

---

## 8. Installation & Setup Instructions

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (Local MongoDB Community Server OR a free MongoDB Atlas cluster)

### Step 1: Install Dependencies
From the `ShareAPlate` root directory:

```bash
npm install
npm run install:all
```

### Step 2: Configure Environment Variables
Create `server/.env` by copying `server/.env.example`:

```bash
cp server/.env.example server/.env
```

Update `server/.env` with your MongoDB URI and a strong `JWT_SECRET`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/shareaplate
JWT_SECRET=your_long_random_secret_key_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
SEED_ON_EMPTY=false
```

### Step 3: Seed Sample Demonstration Data (Optional)
To populate sample users, sample donations (tagged with `Sample` badges in the UI), and sample requests for demonstration:

```bash
npm run seed
```

### Step 4: Run Frontend and Backend
Run both servers concurrently from `ShareAPlate/`:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
# Terminal 1 (Backend on http://localhost:5000)
npm run server

# Terminal 2 (Frontend on http://localhost:5173)
npm run client
```

---

## 9. Demo Login Instructions (After Running `npm run seed`)

If you ran `npm run seed`, the following sample demonstration accounts are created (default demo password: `Demo@1234`, or whatever you set in `SEED_DEMO_PASSWORD`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Donor** | `donor@shareaplate.demo` | `Demo@1234` |
| **Receiver / NGO** | `receiver@shareaplate.demo` | `Demo@1234` |
| **Admin** | `admin@shareaplate.demo` | `Demo@1234` |

*(You can also click the quick-fill demo buttons on the Login page after seeding.)*

---

## 10. Future Scope

- Real-time notifications via Socket.io when requests are submitted or approved.
- Interactive map view (Leaflet / Google Maps) for distance-based food discovery.
- Volunteer delivery matching for receivers without transportation.
- Automated email/SMS reminders prior to food expiry.
