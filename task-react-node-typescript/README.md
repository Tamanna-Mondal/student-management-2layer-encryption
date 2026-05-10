# 🎓 Student CRUD Portal — 2-Layer AES Encryption

A full-stack student management system built with **React + TypeScript** (frontend) and **Node.js + Express + TypeScript** (backend), using **MongoDB** for storage, with **two independent layers of AES-256 encryption** protecting all sensitive data end-to-end.

---

## 📦 Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, TypeScript, Axios, crypto-js  |
| Backend    | Node.js, Express, TypeScript, crypto-js |
| Database   | MongoDB (via Mongoose ODM)              |
| Encryption | AES-256 (crypto-js) × 2 layers + bcrypt|

---

## 🔐 How 2-Level Encryption Works

```
┌─────────────────────────────────────────────────────────────────┐
│                    WRITE FLOW (POST / PUT)                       │
│                                                                  │
│  Browser Form Data (plaintext)                                   │
│       │                                                          │
│       ▼  [Layer 1: AES encrypt with FRONTEND_KEY]               │
│  { encryptedData: "U2FsdGV...==" }  ──── HTTP POST ────▶ Server │
│                                                                  │
│                             Server:                              │
│                  [Decrypt Layer 1 → plaintext]                   │
│                       │                                          │
│                       ▼  [Layer 2: AES encrypt with BACKEND_KEY] │
│                  Stores "V3Jlc3..." in MongoDB                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     READ FLOW (GET)                              │
│                                                                  │
│  MongoDB returns Layer-2 encrypted strings                       │
│       │                                                          │
│       ▼  [Decrypt Layer 2 with BACKEND_KEY → plaintext]         │
│  Server re-encrypts with FRONTEND_KEY (Layer 1)                  │
│       │                                                          │
│       ▼  HTTP Response ────▶ Browser                            │
│  [Frontend decrypts Layer 1 → shows plaintext in UI]            │
└─────────────────────────────────────────────────────────────────┘
```

### Key details
- **Layer 1 key** (`FRONTEND_ENCRYPTION_KEY`) is shared between client and server — used for transit encryption.
- **Layer 2 key** (`BACKEND_ENCRYPTION_KEY`) lives **only on the server** — never exposed to the browser.
- Passwords are additionally hashed with **bcrypt** (cost factor 12) _before_ Layer 2 AES encryption.
- Each email address is also stored as a **SHA-256 hash** to enable unique-email lookup without decrypting every record.
- AES-256 CBC with random IV (handled by crypto-js) ensures the same plaintext produces different ciphertext each time.

---

## 🛠️ Setup Instructions

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally (`mongod`) **or** a MongoDB Atlas URI
- npm or yarn

---

### 1. Clone the repo

```bash
git clone <repo-url>
cd task-react-node-typescript
```

---

### 2. Set up the Backend

```bash
cd server
npm install
```

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student_crud
JWT_SECRET=change_this_to_a_long_random_string
BACKEND_ENCRYPTION_KEY=exactly-32-chars-backend-secret!!   # must be 32 chars
FRONTEND_ENCRYPTION_KEY=exactly-32-chars-frontend-secret!  # must match client
```

Start the backend in development mode:

```bash
npm run dev
```

The server will start at `http://localhost:5000`.

---

### 3. Set up the Frontend

```bash
cd ../client
npm install
```

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENCRYPTION_KEY=exactly-32-chars-frontend-secret!  # must match server
```

Start the React app:

```bash
npm start
```

The app opens at `http://localhost:3000`.

---

## 📡 API Routes

| Method | Route                 | Description             | Body / Auth                     |
|--------|-----------------------|-------------------------|---------------------------------|
| POST   | `/api/login`          | Student login           | `{ encryptedData }` (Layer-1)   |
| POST   | `/api/register`       | Create new student      | `{ encryptedData }` (Layer-1)   |
| GET    | `/api/students`       | List all students       | —                               |
| PUT    | `/api/student/:id`    | Update a student        | `{ encryptedData }` (Layer-1)   |
| DELETE | `/api/student/:id`    | Delete a student        | —                               |

All request bodies with sensitive data are wrapped in a single `{ encryptedData: string }` envelope — the string is a Layer-1 AES ciphertext of the JSON payload.

All GET responses return each field individually encrypted with the frontend key.

---

## 🗂️ Folder Structure

```
task-react-node-typescript/
├── client/                         # React + TypeScript frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── LoginForm.tsx       # Email/password login with validation
│   │   │   ├── StudentForm.tsx     # Registration + edit form
│   │   │   └── StudentList.tsx     # Data table with edit/delete
│   │   ├── utils/
│   │   │   ├── crypto.ts           # Layer-1 encrypt/decrypt helpers
│   │   │   └── api.ts              # Axios calls + payload preparation
│   │   ├── App.tsx                 # Root component, routing, toasts
│   │   └── App.css                 # Dark academic design system
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── server/                         # Node + Express + TypeScript backend
│   ├── src/
│   │   ├── controllers/
│   │   │   └── studentController.ts  # CRUD logic + encryption pipeline
│   │   ├── models/
│   │   │   └── Student.ts            # Mongoose schema (all fields encrypted)
│   │   ├── routes/
│   │   │   └── studentRoutes.ts      # Express router
│   │   ├── utils/
│   │   │   └── crypto.ts             # Layer-1 & Layer-2 helpers
│   │   ├── app.ts                    # Express setup, CORS, middleware
│   │   └── server.ts                 # MongoDB connect + server start
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

---

## 🎯 Features

- **Login** with email + password validation (client-side + server-side)
- **Registration** form with 8 fields: Full Name, Email, Phone, Date of Birth, Gender, Address, Course Enrolled, Password
- **Student Directory** table with search/filter
- **Edit** any student record inline
- **Delete** with confirmation modal
- **2-layer AES-256 encryption** on all sensitive data
- **bcrypt** password hashing before storage
- **TypeScript** end-to-end for type safety
- Responsive, dark-themed UI

---

## 🔒 Security Notes

- Never commit real `.env` files — only `.env.example` is in the repo.
- Rotate both encryption keys and regenerate all records if a key is compromised.
- In production, add JWT authentication middleware to protect write routes.
- Consider moving to envelope encryption (KMS + DEK/KEK) for production-grade key management.

---

## 📸 Screenshots

> Add screenshots to a `screenshots/` folder and reference them here after running the app.

---

## 📄 License

MIT
