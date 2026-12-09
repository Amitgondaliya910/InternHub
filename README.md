# 🚀 InternHub — Internship Management Platform

**InternHub** is a full-stack **MERN** web application designed to streamline the complete internship lifecycle — connecting **Students**, **Companies**, and **Administrators** on a single platform with role-based dashboards, real-time messaging, task tracking, and automated workflows.

---

## ✨ Key Features

### 👨‍🎓 Student Portal
- **Profile & Resume Management:** Build student profiles and upload PDF resumes & avatars.
- **Discover & Apply:** Browse, search, and view detailed internship listings and apply seamlessly.
- **Application & Joining Workflow:** Track application statuses and complete joining formalities.
- **Task Management & Reviews:** View assigned internship tasks, submit work, and post company reviews.

### 🏢 Company Portal
- **Company Branding:** Complete company profiles with logo uploads and organization details.
- **Internship Management:** Post, update, and manage active internship openings.
- **Applicant Tracking:** Review student applications, inspect resumes, and shortlist/hire candidates.
- **Intern Onboarding & Tasks:** Manage intern joining statuses, assign tasks, and review submissions.

### 🛡️ Admin Portal
- **Platform Analytics:** Interactive charts and metrics powered by **Recharts**.
- **Centralized Moderation:** Monitor and manage students, companies, internships, and applications.
- **Support & Logs:** Handle Contact Us inquiries and track platform-wide activity history.

### ⚡ Real-Time & Automation
- **Live Messaging:** Real-time 1-on-1 chat with file sharing between students and companies via **Socket.io**.
- **Notifications & Cron Jobs:** Real-time alerts and automated background jobs (`node-cron`) for internship deadlines and reminders.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router v7, Axios, Socket.io Client, Recharts, React Toastify, CSS3 |
| **Backend** | Node.js, Express 5, Socket.io, Multer, Express Validator, Node-Cron |
| **Database** | MongoDB, Mongoose |
| **Authentication** | JSON Web Tokens (JWT), bcryptjs |

---

## 📂 Project Structure

```text
InternHub/
├── client/                 # React + Vite frontend (runs on port 3001)
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       └── pages/
├── server/                 # Node.js + Express backend (runs on port 5000)
│   ├── config/             # MongoDB connection setup
│   ├── controllers/        # Route controllers (Auth, Student, Company, Admin, etc.)
│   ├── cron/               # Scheduled background jobs
│   ├── middleware/         # JWT auth, role checks, validation & Multer file uploads
│   ├── models/             # Mongoose schemas
│   ├── routes/             # REST API endpoints
│   └── server.js           # Express + Socket.io entry point
└── README.md
```

---

## ⚙️ Local Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/Amitgondaliya910/InternHub.git
cd InternHub
```

### 2. Configure Backend Environment Variables
Create a `.env` file inside the `server/` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

### 3. Install Dependencies & Start Backend
```bash
cd server
npm install
npm run dev
```
*(Optional: Run `node seedAdmin.js` once to seed the default admin account.)*

### 4. Install Dependencies & Start Frontend
Open a new terminal in the project root:
```bash
cd client
npm install
npm run dev
```

- **Frontend:** http://localhost:3001  
- **Backend API:** http://localhost:5000

---

## 👤 Author

**Amit Gondaliya**  
- GitHub: [@Amitgondaliya910](https://github.com/Amitgondaliya910)