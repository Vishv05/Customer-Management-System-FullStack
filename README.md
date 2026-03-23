<<<<<<< HEAD
# 🏢 Customer Management System

A full-stack web application for managing customers and complaints with authentication, CRUD operations, and a modern dashboard interface.

**Live Deployment:** Coming Soon  
**Demo Video:** Coming Soon

---

## 🚀 Quick Commands to Run

### Prerequisites
- **Node.js** (v18+) - [Download](https://nodejs.org/)
- **MongoDB** (v6+) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn**

### Step 1: Install Dependencies (First Time Only)

```powershell
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### Step 2: Start MongoDB

```powershell
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl start mongod
```

### Step 3: Start Backend (Terminal 1)

```powershell
cd backend
npm start
```

**Expected Output:**
```
✅ MongoDB Connected: localhost
📊 Database Name: customer_management_db
🚀 Server running on port 5000
🌐 API URL: http://localhost:5000
```

### Step 4: Start Frontend (Terminal 2 - New Terminal)

```powershell
cd frontend
npm run dev
```

**Expected Output:**
```
VITE v5.0.8  ready in 500 ms
➜  Local:   http://localhost:5173/
```

### Step 5: Open Application

```
http://localhost:5173
```

---

## 📋 All Available Commands

### Backend Commands

```powershell
# Start backend server
npm start

# Start with nodemon (auto-reload on changes)
npm run dev

# Seed sample data
npm run seed
```

### Frontend Commands

```powershell
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### MongoDB Commands

```powershell
# Start MongoDB service
net start MongoDB

# Stop MongoDB service
net stop MongoDB

# Connect to MongoDB shell
mongosh

# Check MongoDB status
net start MongoDB /query
```

---

## 🔐 Demo Credentials

After seeding, use these credentials to login:

**Email:** admin@example.com  
**Password:** admin123

Or register a new account using the Register page.

---

## 📚 Project Features

### ✨ Authentication
- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Protected routes (frontend & backend)
- 7-day token expiration

### 👥 Customer Management (CRUD)
- Create new customers
- View all customers with pagination
- Update customer information
- Soft delete customers
- Search by name/email
- Filter by status (Active/Inactive)
- View customer details

### 📋 Complaint Management (CRUD)
- Add new complaints
- View all complaints with filters
- Update complaint status and resolution
- Delete complaints
- Search by title, description, customer
- Filter by status, priority, category, platform
- View complaint details and history

### 📊 Dashboard
- **Customer Stats:** Total, Active, Inactive
- **Complaint Stats:** Total, Open, In Progress, Resolved, Closed
- Recently added customers
- Recent complaints
- Quick action cards
- Interactive widgets

### 🎨 UI/UX Features
- Modern, clean interface
- Responsive design (mobile-friendly)
- Loading states
- Error handling with messages
- Success notifications
- Confirmation modals
- Data tables with sorting
- Status/Priority badges with colors

---

## 📖 Project Structure

```
customer-management-system/
│
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Auth logic
│   │   ├── customerController.js # Customer CRUD
│   │   └── complaintController.js # Complaint CRUD
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT verification
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Customer.js           # Customer schema
│   │   └── Complaint.js          # Complaint schema
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── customerRoutes.js     # Customer endpoints
│   │   └── complaintRoutes.js    # Complaint endpoints
│   ├── .env                      # Environment variables
│   ├── server.js                 # Entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── DashboardCard.jsx
│   │   │   └── ConfirmModal.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CustomerList.jsx
│   │   │   ├── AddCustomer.jsx
│   │   │   ├── EditCustomer.jsx
│   │   │   ├── ViewCustomer.jsx
│   │   │   ├── ComplaintList.jsx
│   │   │   ├── AddComplaint.jsx
│   │   │   ├── EditComplaint.jsx
│   │   │   └── ViewComplaint.jsx
│   │   ├── services/
│   │   │   └── api.js            # API service layer
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Auth state management
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **React Router v6** - Client-side routing
- **Axios** - HTTP client
- **Vite** - Build tool
- **Pure CSS** - Styling

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication token
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin requests

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```
MongoServerError: connect ECONNREFUSED
```
**Solution:** Ensure MongoDB is running
```powershell
net start MongoDB
```

### Port Already in Use
```
EADDRINUSE: address already in use :::5000
```
**Solution:** Kill the process using the port
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill process (replace PID)
taskkill /PID <PID> /F
```

### CORS Error
**Solution:** Backend CORS is already configured for `http://localhost:5173`

### JWT Token Invalid
**Solution:** Clear browser storage and login again
```javascript
// In browser console:
localStorage.clear()
location.reload()
```

---

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/stats` - Get customer statistics
- `GET /api/customers/:id` - Get single customer
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Complaints
- `GET /api/complaints` - Get all complaints
- `GET /api/complaints/stats` - Get complaint statistics
- `GET /api/complaints/:id` - Get single complaint
- `POST /api/complaints` - Create complaint
- `PUT /api/complaints/:id` - Update complaint
- `DELETE /api/complaints/:id` - Delete complaint

---

## 📊 Sample Data

Run the seed script to populate sample data:

```powershell
cd backend
npm run seed
```

This creates:
- 1 Admin user (admin@example.com / admin123)
- 10 Sample customers
- Sample complaints

---

## 🎓 Academic Notes

### Key Concepts

1. **Full Stack Architecture**
   - Frontend: React SPA
   - Backend: Express API
   - Database: MongoDB

2. **Authentication Flow**
   - Register → Validate → Hash Password → Save
   - Login → Find User → Compare Password → Generate JWT
   - Protected Routes → Verify JWT → Allow Access

3. **CRUD Operations**
   - **C**reate: POST to add records
   - **R**ead: GET to fetch records
   - **U**pdate: PUT to modify records
   - **D**elete: DELETE to remove records (soft delete: mark as deleted)

4. **Soft Delete Strategy**
   - Mark records as deleted instead of removing
   - Allows data recovery
   - Maintains data integrity

5. **Component-Based Architecture**
   - Reusable React components
   - State management with hooks
   - Context API for auth state

---

## ✅ Testing Checklist

Before deployment, test:

- [ ] User registration
- [ ] User login
- [ ] Add customer
- [ ] Edit customer
- [ ] Delete customer
- [ ] Add complaint
- [ ] Edit complaint
- [ ] Delete complaint
- [ ] Dashboard loads
- [ ] Search functionality
- [ ] Filters work
- [ ] Logout functionality

---

## 📝 Environment Setup

### Backend .env File
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/customer_management_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=7d
```

### Frontend .env (if needed)
```
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Deployment

### Build Frontend
```powershell
cd frontend
npm run build
```

### Deploy Backend
- Update `NODE_ENV` to `production`
- Change `JWT_SECRET` to a strong random string
- Connect to production MongoDB

### Deploy Frontend
- Upload build folder to static hosting (Vercel, Netlify, etc.)
- Update API URL to production backend URL

---

## 📞 Support & Help

If you encounter issues:
1. Check the Troubleshooting section
2. Verify MongoDB is running
3. Check browser console for errors (F12)
4. Verify ports 5000 and 5173 are free
5. Clear browser cache and localStorage

---

## 📄 License

This project is created for educational purposes. Free to use for academic projects.

---

## 🎯 Next Steps

1. ✅ Review this README
2. ✅ Follow quick commands to run
3. ✅ Explore all features
4. ✅ Review code structure
5. ✅ Customize as needed

---

**Happy Coding! 🚀**
























































































































































































































Remember: Documentation is your friend, not your enemy. Take it step by step!**Happy Learning! 📚✨**---| DOCS_GUIDE.md (this file) | Small | 5 min | Low ⭐ || DEPLOYMENT.md | Medium | 20 min | Medium ⭐⭐ || EXAM_CHECKLIST.md | Large | 30 min | High ⭐⭐⭐ || PROJECT_OVERVIEW.md | Medium | 20 min | High ⭐⭐⭐ || README.md | Large | 30 min | High ⭐⭐⭐ || QUICKSTART.md | Medium | 10 min | High ⭐⭐⭐ ||------|------|-----------|----------|| File | Size | Read Time | Priority |## 📝 Documentation Summary---4. You're ready!3. Practice demo (30 minutes)2. Read EXAM_CHECKLIST.md (20 minutes)1. Read PROJECT_OVERVIEW.md (30 minutes)### For Exam:4. Come back to read more!3. Get the app running2. Follow steps 1-61. Open QUICKSTART.md### Start Here:## 📞 Still Confused?---- Sample data? → README.md (Sample Data section) or backend/seedData.js- Tech stack? → README.md or PROJECT_OVERVIEW.md- Database setup? → DEPLOYMENT.md- Troubleshooting? → QUICKSTART.md- Demo flow? → EXAM_CHECKLIST.md- Viva questions? → EXAM_CHECKLIST.md- Architecture? → PROJECT_OVERVIEW.md- API endpoints? → README.md (API Documentation section)- Installation steps? → QUICKSTART.md or README.md**Looking for:**## 🔍 Quick Search Guide---- ⚠️ QUICKSTART.md (Optional - helpful for evaluators)- ⚠️ EXAM_CHECKLIST.md (Optional - for personal use)- ✅ All code files with comments- ✅ PROJECT_OVERVIEW.md (Architecture explanation)- ✅ README.md (Main documentation)Include these files in your project submission:## 🎓 For Academic Submission---5. **Bookmark important sections** - You'll refer back often4. **Print if allowed** - EXAM_CHECKLIST.md is useful on paper3. **Review before exam** - PROJECT_OVERVIEW.md is your friend2. **Hands-on first** - Set up and run before deep reading1. **Don't read everything at once** - Start with QUICKSTART.md## 💡 Pro Tips---2. EXAM_CHECKLIST.md (Q&A section)1. PROJECT_OVERVIEW.md (Architecture & APIs)### For Quick Reference:3. DEPLOYMENT.md (Setup guide)2. EXAM_CHECKLIST.md (Preparation)1. PROJECT_OVERVIEW.md (Concepts)### For Exam Preparation:3. PROJECT_OVERVIEW.md (Architecture)2. README.md (Understanding)1. QUICKSTART.md (Setup)### For First-Time Users:## 📖 Recommended Reading Order---| Troubleshooting | QUICKSTART.md → README.md || Day of exam | EXAM_CHECKLIST.md || Quick revision | PROJECT_OVERVIEW.md || Need API details | README.md || Setting up for demo | DEPLOYMENT.md || Preparing for exam | EXAM_CHECKLIST.md || Understanding architecture | PROJECT_OVERVIEW.md || Learning the system | README.md || First time setup | QUICKSTART.md ||-----------|-----------|| Situation | Read This |## 🎯 Which File When?---- [ ] Stay calm and confident!- [ ] Follow startup sequence- [ ] Quick review of EXAM_CHECKLIST.md### Exam Day- [ ] Note down any questions- [ ] Do a complete demo run- [ ] Go through EXAM_CHECKLIST.md- [ ] Review PROJECT_OVERVIEW.md (key concepts)### Day Before Exam- [ ] Test all features- [ ] Answer practice questions- [ ] Practice the demo flow from EXAM_CHECKLIST.md- [ ] Follow DEPLOYMENT.md to set up on another computer### Week 3: Practice- [ ] Understand architecture- [ ] Go through code files- [ ] Review PROJECT_OVERVIEW.md- [ ] Read complete README.md### Week 2: Deep Dive- [ ] Play with all features- [ ] Run the application- [ ] Set up the project- [ ] Read QUICKSTART.md### Week 1: Understanding## 📅 Reading Schedule---👉 **Use this for college lab setup**- Testing workflow- Pre-demo checklist- Database backup/restore- Network access configuration- Batch scripts for easy startup- Lab computer setup guide**Contains:****When to read:** When setting up on a new machine  **Purpose:** Setting up on lab/demo computers  ### 5. **DEPLOYMENT.md** 📦---👉 **Your exam day companion!**- Scoring tips- Emergency troubleshooting- Viva questions and answers- Demo flow with timing- Day-of-exam startup sequence- Week-by-week preparation plan**Contains:****When to read:** 1 week before exam, day before, and morning of exam  **Purpose:** Preparation checklist for exams/demos  ### 4. **EXAM_CHECKLIST.md** ✅---👉 **Read this the night before your exam!**- Quick reference commands- Common interview questions- Key concepts for viva- File structure explanation- Data flow examples- System architecture diagrams**Contains:****When to read:** Before exam/viva for revision  **Purpose:** Visual guide and architecture explanation  ### 3. **PROJECT_OVERVIEW.md** 🏗️---👉 **Read this for comprehensive understanding**- Learning resources- Security features- API documentation- Installation guide- Complete tech stack details- Full feature list**Contains:****When to read:** After initial setup, for detailed information  **Purpose:** Complete project documentation  ### 2. **README.md** 📖---👉 **Start here if you're new!**- Testing checklist- Common issues and fixes- How to start the application- Simple step-by-step installation**Contains:****When to read:** First time setup  **Purpose:** Get up and running in 5 minutes  ### 1. **QUICKSTART.md** ⚡## 📄 Documentation Files---This project includes several documentation files. Here's what each one is for:A complete full-stack web application for managing customer records with authentication, CRUD operations, and a modern dashboard interface.

## � Quick Links

- **New to the project?** → Start with [QUICKSTART.md](QUICKSTART.md) (5-minute setup)
- **Need overview?** → Read [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) (Visual guide)
- **Preparing for exam?** → Check [EXAM_CHECKLIST.md](EXAM_CHECKLIST.md) (Demo preparation)
- **Setting up for demo?** → See [DEPLOYMENT.md](DEPLOYMENT.md) (Lab setup guide)
- **Want details?** → Continue reading this README

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Sample Data](#sample-data)
- [API Documentation](#api-documentation)
- [Demo Credentials](#demo-credentials)
- [Screenshots](#screenshots)
- [Academic Notes](#academic-notes)

---

## ✨ Features

### Authentication
- ✅ User registration and login
- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Protected routes

### Customer Management
- ✅ Create new customers
- ✅ View all customers (with pagination)
- ✅ Update customer information
- ✅ Soft delete customers
- ✅ Search customers by name/email
- ✅ Filter by status (Active/Inactive)

### Dashboard
- ✅ Total customers count
- ✅ Active vs Inactive statistics
- ✅ Recently added customers
- ✅ Quick action cards

### UI/UX
- ✅ Modern, clean interface
- ✅ Responsive design (mobile-friendly)
- ✅ Loading states
- ✅ Error handling
- ✅ Confirmation modals
- ✅ Success/error messages

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **React Router v6** - Client-side routing
- **Axios** - HTTP client
- **Vite** - Build tool
- **Pure CSS** - Styling

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing

---

## 📁 Project Structure

```
customer-management-system/
│
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection
│   ├── controllers/
│   │   ├── authController.js     # Auth logic
│   │   └── customerController.js # Customer CRUD logic
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT verification
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── Customer.js           # Customer schema
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   └── customerRoutes.js     # Customer endpoints
│   ├── .env                      # Environment variables
│   ├── server.js                 # Entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── DashboardCard.jsx
│   │   │   └── ConfirmModal.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CustomerList.jsx
│   │   │   ├── AddCustomer.jsx
│   │   │   ├── EditCustomer.jsx
│   │   │   └── ViewCustomer.jsx
│   │   ├── services/
│   │   │   └── api.js            # API service layer
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Auth state management
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v6 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** - Comes with Node.js

### Verify Installation
```bash
node --version
npm --version
mongod --version
```

---

## 📦 Installation

### Step 1: Clone or Extract the Project

```bash
cd customer-management-system
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

---

## ⚙️ Configuration

### Backend Configuration

1. Navigate to `backend` folder
2. The `.env` file already exists with these settings:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/customer_management_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=7d
```

**⚠️ Important for Production:**
- Change `JWT_SECRET` to a strong random string
- Set `NODE_ENV` to `production`

### Frontend Configuration

The frontend is already configured to connect to `http://localhost:5000` in:
> **Quick Start:** For a faster setup guide, see [QUICKSTART.md](QUICKSTART.md)

### Step 1: Start MongoDB

**Windows:**
```bash
# Start MongoDB service
net start MongoDB
```

**Mac/Linux:**
```bash
# Start MongoDB
sudo systemctl start mongod
# OR
mongod --dbpath /path/to/data/directory
```

**Verify MongoDB is Running:**
```bash
mongosh
# Should connect successfully
```

### Step 2: Start Backend Server

Open a terminal in the `backend` folder:

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
📊 Database Name: customer_management_db
🚀 Server running on port 5000
🌐 API URL: http://localhost:5000
```

### Step 3: Start Frontend Development Server

Open a **new terminal** in the `frontend` folder:

```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 4: Access the Application

Open your browser and go to:
```
http://localhost:5173
```

---

## 🌱 Sample Data

To populate the database with sample data for testing:

```bash
cd backend
npm run seed
```

This will create:
- **1 Admin User:** admin@example.com / admin123
- **10 Sample Customers:** With various names, emails, and statuses

**Note:** This will clear existing data before seeding.  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 4: Access the Application

Open your browser and go to:
```
http://localhost:5173
```

---

## 🔐 Demo Credentials

### For Testing/Demo

**Register a new user** or use these test credentials if you seed the database:

**Email:** admin@example.com  
**Password:** admin123

> **Note:** You'll need to register at least one admin user through the Register page first.

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### 1. Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "token": "jwt_token_here"
  }
}
```

#### 2. Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "jwt_token_here"
  }
}
```

#### 3. Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>

Response: 
{
  "success": true,
  "data": { ... }
}
```

### Customer Endpoints (All require JWT token)

#### 1. Get All Customers
```http
GET /api/customers?search=john&status=Active&page=1&limit=10
Authorization: Bearer <token>

Response:
{
  "success": true,
  "count": 10,
  "total": 50,
  "page": 1,
  "pages": 5,
  "data": [ ... ]
}
```

#### 2. Get Customer Statistics
```http
GET /api/customers/stats
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "stats": {
      "total": 50,
      "active": 35,
      "inactive": 15
    },
    "recentCustomers": [ ... ]
  }
}
```

#### 3. Get Single Customer
```http
GET /api/customers/:id
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": { ... }
}
```

#### 4. Create Customer
```http
POST /api/customers
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "1234567890",
  "address": "123 Main St",
  "status": "Active"
}

Response:
{
  "success": true,
  "message": "Customer created successfully",
  "data": { ... }
}
```

#### 5. Update Customer
```http
PUT /api/customers/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith Updated",
  "status": "Inactive"
}

Response:
{
  "success": true,
  "message": "Customer updated successfully",
  "data": { ... }
}
```

#### 6. Delete Customer (Soft Delete)
```http
DELETE /api/customers/:id
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Customer deleted successfully"
}
```

---

## 📸 Screenshots

### Login Page
- Clean authentication interface
- Demo credentials displayed
- Link to registration

### Dashboard
- Total customers widget
- Active/Inactive statistics
- Recently added customers table
- Quick action cards

### Customer List
- Searchable data table
- Status filters
- Pagination
- Action buttons (View, Edit, Delete)

### Add/Edit Customer
- Form validation
- Required field indicators
- Status dropdown
- Cancel/Submit buttons

### View Customer Details
- Read-only information display
- Edit button
- Timestamp information

---

## 🎓 Academic Notes

### For Sessional Exam / Viva Preparation

#### Key Concepts to Explain:

**1. Full Stack Architecture**
- Frontend (React) communicates with Backend (Express) via REST API
- Backend connects to MongoDB database
- JWT tokens for authentication

**2. MVC Pattern**
- **Models**: Define data structure (User, Customer)
- **Controllers**: Business logic (authController, customerController)
- **Routes**: API endpoints mapping

**3. Authentication Flow**
1. User submits credentials
2. Backend validates and generates JWT token
3. Frontend stores token in localStorage
4. Token sent in Authorization header for protected routes
5. Middleware verifies token before allowing access

**4. CRUD Operations**
- **Create**: POST /api/customers
- **Read**: GET /api/customers, GET /api/customers/:id
- **Update**: PUT /api/customers/:id
- **Delete**: DELETE /api/customers/:id (soft delete)

**5. Soft Delete**
- Records are marked as deleted (`isDeleted: true`)
- Not removed from database
- Allows recovery if needed

**6. React Components**
- **Functional Components**: Modern React approach
- **Hooks**: useState, useEffect, useContext
- **Context API**: Global state for authentication
- **React Router**: Client-side navigation

**7. Security Features**
- Password hashing with bcrypt
- JWT token expiration
- Protected routes (frontend & backend)
- Input validation
- CORS configuration

**8. Database Schema**
- Mongoose schemas with validation
- References (createdBy field)
- Indexes for performance
- Timestamps (createdAt, updatedAt)

---

## 🐛 Common Issues & Solutions

### Issue 1: MongoDB Connection Error
**Error:** `MongoServerError: connect ECONNREFUSED`

**Solution:**
- Ensure MongoDB is running: `net start MongoDB` (Windows) or `sudo systemctl start mongod` (Linux)
- Check MongoDB is listening on port 27017

### Issue 2: Port Already in Use
**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
- Kill process using port: 
  - Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
  - Mac/Linux: `lsof -ti:5000 | xargs kill`
- Or change PORT in `.env` file

### Issue 3: CORS Error
**Error:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:**
- Verify backend has CORS enabled (already configured in `server.js`)
- Check frontend API baseURL matches backend URL

### Issue 4: JWT Token Invalid
**Error:** `Invalid or expired token`

**Solution:**
- Clear localStorage: `localStorage.clear()`
- Logout and login again
- Check JWT_SECRET matches in backend

---

## 📚 Learning Resources

- [React Documentation](https://react.dev/)
- [Express.js Guide](https://expressjs.com/)
- [MongoDB Manual](https://www.mongodb.com/docs/)
- [Mongoose Docs](https://mongoosejs.com/)
- [JWT Introduction](https://jwt.io/introduction)

---

## 🎯 Future Enhancements (Optional)

- Email verification
- Password reset functionality
- Export customers to CSV/Excel
- Advanced filtering and sorting
- Customer activity logs
- Role-based permissions (Admin, Manager, User)
- Profile picture upload
- Dark mode toggle

---

## 📄 License

This project is created for educational purposes. Free to use for academic projects.

---

## 👨‍💻 Developer Notes

**Project Created:** January 2026  
**Purpose:** Academic Project - Full Stack Development  
**Suitable For:** College Sessional Exams, Final Year Projects  

**Estimated Time to Build:** 8-12 hours  
**Difficulty Level:** Intermediate  

---

## 📞 Support

For questions or issues:
1. Review this README thoroughly
2. Check the console for error messages
3. Verify all prerequisites are installed
4. Ensure MongoDB is running

---

**Happy Coding! 🚀**
=======
# Customer-Management-System-FullStack
Developed a full-stack Customer Management System to handle customer records, manage interactions, and provide a structured interface for efficient data management.
>>>>>>> 0ae162f3cc4b18697e22f43cd1742d96f3b61484
