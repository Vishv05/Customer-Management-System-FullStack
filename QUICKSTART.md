# ⚡ Quick Start Guide

Get the Customer Management System running in **5 minutes**!

## 📋 Prerequisites Checklist

Make sure you have these installed:
- ✅ Node.js (v18+) - [Download](https://nodejs.org/)
- ✅ MongoDB (v6+) - [Download](https://www.mongodb.com/try/download/community)
- ✅ A code editor (VS Code recommended)

---

## 🚀 Step-by-Step Setup

### Step 1: Install Dependencies (2 minutes)

Open PowerShell/Terminal and run:

```powershell
# Navigate to backend folder
cd C:\customer-management-system\backend
npm install

# Navigate to frontend folder
cd ..\frontend
npm install
```

**Wait for installations to complete.** ⏳

---

### Step 2: Start MongoDB (30 seconds)

**Windows:**
```powershell
net start MongoDB
```

**Mac/Linux:**
```bash
sudo systemctl start mongod
```

**Verify MongoDB is running:**
```powershell
mongosh
# Type 'exit' to quit if it connects
```

---

### Step 3: Seed Sample Data (Optional - 30 seconds)

This adds 1 admin user + 10 sample customers for testing.

```powershell
cd C:\customer-management-system\backend
node seedData.js
```

You should see:
```
✅ Database seeding completed successfully!
📝 You can now login with:
   Email: admin@example.com
   Password: admin123
```

**Skip this step if you want to start fresh and register manually.**

---

### Step 4: Start Backend Server (1 minute)

Open a PowerShell window:

```powershell
cd C:\customer-management-system\backend
npm run dev
```

**✅ Success indicators:**
- `✅ MongoDB Connected`
- `🚀 Server running on port 5000`

**Keep this terminal running!**

---

### Step 5: Start Frontend Server (1 minute)

Open a **NEW** PowerShell window:

```powershell
cd C:\customer-management-system\frontend
npm run dev
```

**✅ Success indicators:**
- `Local: http://localhost:5173/`

**Keep this terminal running too!**

---

### Step 6: Open Application

Open your browser and go to:
```
http://localhost:5173
```

---

## 🎉 You're Ready!

### If You Seeded Data:
**Login with:**
- Email: `admin@example.com`
- Password: `admin123`

### If You Didn't Seed:
1. Click "Register here"
2. Create a new account
3. Login with your credentials

---

## 🧪 Testing the Application

Once logged in, try:
1. ✅ View Dashboard (see statistics)
2. ✅ Go to Customers page
3. ✅ Add a new customer
4. ✅ Search/Filter customers
5. ✅ Edit a customer
6. ✅ View customer details
7. ✅ Delete a customer

---

## ⚠️ Common Issues

### Issue: MongoDB Not Running
**Error:** `MongoDB Connection Error`

**Fix:**
```powershell
net start MongoDB
```

---

### Issue: Port Already in Use
**Error:** `EADDRINUSE :::5000` or `:::5173`

**Fix - Kill the process:**
```powershell
# For port 5000
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F

# For port 5173
netstat -ano | findstr :5173
taskkill /PID <PID_NUMBER> /F
```

---

### Issue: Backend Not Connecting to Frontend
**Fix:**
1. Check backend is running on port 5000
2. Check frontend is running on port 5173
3. Restart both servers

---

## 🛑 Stopping the Application

1. Go to each terminal window
2. Press `Ctrl + C`
3. Type `Y` to confirm

**To stop MongoDB:**
```powershell
net stop MongoDB
```

---

## 📂 Project Structure Quick Reference

```
backend/
  ├── server.js          # Start here to understand backend
  ├── models/            # Database schemas
  ├── controllers/       # Business logic
  └── routes/            # API endpoints

frontend/
  ├── src/
  │   ├── App.jsx        # Start here for frontend
  │   ├── pages/         # All pages
  │   └── components/    # Reusable components
```

---

## 📱 Demo Credentials

**After seeding:**
- Email: admin@example.com
- Password: admin123

**Sample Customers:** 10 customers with various statuses

---

## 🎓 For Exam/Demo

### Before Your Demo:
1. ✅ Run seed data (`node seedData.js`)
2. ✅ Start both servers
3. ✅ Open browser to login page
4. ✅ Have README.md open for reference

### What to Demonstrate:
1. Authentication (login/register)
2. Dashboard overview
3. CRUD operations on customers
4. Search and filter functionality
5. Form validation

### What to Explain:
- Full stack architecture
- REST API communication
- JWT authentication
- MongoDB database
- React components and routing

---

## 📚 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the code with comments
- Try customizing features
- Practice explaining the architecture

---

## 💡 Tips

1. **Always start MongoDB first**
2. **Keep terminals open while testing**
3. **Use Ctrl+C to stop servers**
4. **Clear browser cache if login issues occur**
5. **Check console for errors**

---

**That's it! You're all set up! 🚀**

Need more help? Check the main README.md file.
