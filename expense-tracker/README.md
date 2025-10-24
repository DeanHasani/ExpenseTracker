# Expense Tracker - Full Stack Application

A simple expense tracking application built with **Vite React**, **Node.js/Express**, **Brevo Email service** and **MongoDB**. It tracks expenses by category and sends email alerts when spending exceeds budget limits.

---

## Features

-  Create and manage expense categories
-  Add expenses with amounts and descriptions
-  View total spending by category
-  Automatic email notifications when budget is exceeded
-  Delete expenses
-  Real-time budget status tracking

---

##  Tech Stack

### Frontend
- Vite React (with Hooks)
- Axios for API calls
- Lucide React for icons

### Backend
- Node.js & Express
- MongoDB with Mongoose
- Brevo for email notifications
- CORS for cross-origin requests

---

## 🏗️ Project Structure

expense-tracker/
├── backend/
│   ├── models/
│   │   ├── Category.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── categories.js
│   │   └── expenses.js
│   ├── services/
│   │   └── emailService.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── public/
│   │   └── savings.svg
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
└── README.md



## Time Spent
- Backend setup & models: 55 min
- API routes: 45 min
- Email integration: 60 min
- Frontend: 30 min
**Total: 3 hours 10 minutes**


---

## Setup & Installation

### Clone repository localy using git

### Backend
1. Navigate to the backend folder:
   cd backend
   npm install
   npm run dev 


### Frontend
2. Navigate to the frontend folder:
   cd frontend
   npm install
   npm start