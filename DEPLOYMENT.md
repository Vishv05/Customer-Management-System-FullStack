# 📦 Local Deployment Guide

This guide covers deploying the Customer Management System on your **local machine or college lab computer** for demonstration purposes.

> **Note:** This is NOT for production cloud deployment. It's for running the app locally for exams, presentations, or demos.

---

## 🎯 Deployment Scenarios

### Scenario 1: Running on Your Own Laptop
✅ **Already covered in QUICKSTART.md**

### Scenario 2: Setting Up on College Lab Computer
📍 **Follow this guide**

### Scenario 3: Demo on Another Computer
📍 **Follow this guide**

---

## 🖥️ Setup on a New Computer (Lab/Demo)

### Prerequisites (Install First)

1. **Node.js** (Download from: https://nodejs.org/)
   - Version: 18 or higher
   - Installation: Default settings, click "Next"

2. **MongoDB Community Edition** (Download from: https://www.mongodb.com/try/download/community)
   - Version: 6 or higher
   - Installation: Choose "Complete" installation
   - ✅ Check "Install MongoDB as a Service"

3. **Git** (Optional - for cloning)
   - Download from: https://git-scm.com/

---

## 📁 Transfer Project Files

### Option A: Using USB Drive
1. Copy the entire `customer-management-system` folder
2. Paste to: `C:\` or any location
3. Remember the path!

### Option B: Using Git
```bash
git clone <your-repository-url>
cd customer-management-system
```

### Option C: Using ZIP
1. Extract the ZIP file
2. Place folder in `C:\customer-management-system`

---

## 🔧 Installation Steps (One-Time Setup)

### Step 1: Install Backend Dependencies

```powershell
cd C:\customer-management-system\backend
npm install
```

⏳ **Wait time:** 2-3 minutes

### Step 2: Install Frontend Dependencies

```powershell
cd C:\customer-management-system\frontend
npm install
```

⏳ **Wait time:** 2-3 minutes

### Step 3: Verify MongoDB Service

**Windows:**
```powershell
# Check if MongoDB service is running
net start | findstr MongoDB

# If not running, start it
net start MongoDB
```

**To test connection:**
```powershell
mongosh
# Should connect successfully
# Type: exit
```

### Step 4: Seed Sample Data

```powershell
cd C:\customer-management-system\backend
node seedData.js
```

**Expected output:**
```
✅ Database seeding completed successfully!
📝 Login credentials created
```

---

## 🚀 Running the Application

### Quick Launch (Every Time)

**Terminal 1 - Backend:**
```powershell
cd C:\customer-management-system\backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd C:\customer-management-system\frontend
npm run dev
```

**Browser:**
```
http://localhost:5173
```

---

## 📝 Creating a Batch Script (Optional)

Create a file: `start-backend.bat` in the backend folder

```batch
@echo off
echo Starting Backend Server...
cd /d "%~dp0"
npm run dev
pause
```

Create a file: `start-frontend.bat` in the frontend folder

```batch
@echo off
echo Starting Frontend Server...
cd /d "%~dp0"
npm run dev
pause
```

**Usage:**
1. Double-click `start-backend.bat`
2. Double-click `start-frontend.bat`
3. Open browser to `http://localhost:5173`

---

## 🔒 Security for Demo

### Change Default Credentials

After seeding, you can create a new admin:
1. Go to Register page
2. Create account with your email
3. Use this for demo instead

### Change JWT Secret (Recommended)

Edit `backend/.env`:
```env
JWT_SECRET=change_this_to_something_random_and_secure_12345
```

---

## 🎓 For College Lab/Exam Setup

### Before Exam Day:

1. ✅ **Install all prerequisites** on lab computer
2. ✅ **Copy project folder** to lab computer
3. ✅ **Run `npm install`** for both backend and frontend
4. ✅ **Test the application** fully
5. ✅ **Seed sample data** (`node seedData.js`)
6. ✅ **Keep credentials ready** (admin@example.com / admin123)

### During Exam/Demo:

1. ✅ Start MongoDB service
2. ✅ Start backend server (Terminal 1)
3. ✅ Start frontend server (Terminal 2)
4. ✅ Open browser to `http://localhost:5173`
5. ✅ Login and demonstrate features

### After Exam:

```powershell
# Stop servers: Press Ctrl+C in both terminals

# Optional: Clean database
mongosh
use customer_management_db
db.dropDatabase()
exit
```

---

## 📊 Database Backup & Restore

### Backup Database (Before Exam)

```powershell
# Create backup folder
mkdir C:\customer-management-backup

# Backup database
mongodump --db customer_management_db --out C:\customer-management-backup
```

### Restore Database (If Needed)

```powershell
# Restore from backup
mongorestore --db customer_management_db C:\customer-management-backup\customer_management_db
```

---

## 🧪 Pre-Demo Checklist

✅ MongoDB service is running  
✅ Backend starts without errors  
✅ Frontend starts without errors  
✅ Can login successfully  
✅ Dashboard shows data  
✅ Can create a customer  
✅ Can edit a customer  
✅ Can delete a customer  
✅ Search works  
✅ No console errors  

---

## ⚠️ Troubleshooting

### MongoDB Won't Start

**Windows:**
```powershell
# Try manually
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath "C:\data\db"
```

Create data folder if missing:
```powershell
mkdir C:\data\db
```

### Dependencies Not Installing

```powershell
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rmdir /s /q node_modules
npm install
```

### Port Conflicts

Change ports in:
- Backend: `backend/.env` → `PORT=5001`
- Frontend: `frontend/vite.config.js` → `port: 5174`
- API: `frontend/src/services/api.js` → `baseURL: 'http://localhost:5001/api'`

---

## 🌐 Network Access (Optional)

If you want classmates to access your app:

### Step 1: Find Your IP
```powershell
ipconfig
# Look for "IPv4 Address"
# Example: 192.168.1.100
```

### Step 2: Update Frontend Config

Edit `frontend/vite.config.js`:
```javascript
server: {
  host: '0.0.0.0',
  port: 5173,
}
```

### Step 3: Update API URL

Edit `frontend/src/services/api.js`:
```javascript
baseURL: 'http://YOUR_IP_ADDRESS:5000/api'
// Example: 'http://192.168.1.100:5000/api'
```

### Step 4: Others Can Access
```
http://YOUR_IP_ADDRESS:5173
```

---

## 📱 Testing Checklist

Before your demo, test all these:

### Authentication
- [ ] Register new user
- [ ] Login with credentials
- [ ] Logout
- [ ] Protected routes work

### Dashboard
- [ ] Statistics display correctly
- [ ] Recent customers show
- [ ] Quick actions work

### Customer Management
- [ ] Add new customer
- [ ] View customer list
- [ ] Search customers
- [ ] Filter by status
- [ ] Edit customer
- [ ] View customer details
- [ ] Delete customer (with confirmation)
- [ ] Pagination works

### Error Handling
- [ ] Form validation works
- [ ] Invalid login shows error
- [ ] Duplicate email prevented
- [ ] Network errors handled

---

## 💾 Resetting Database

To start fresh:

```powershell
# Option 1: Drop database
mongosh
use customer_management_db
db.dropDatabase()
exit

# Option 2: Reseed data
cd C:\customer-management-system\backend
node seedData.js
```

---

## 📚 Final Tips for Demo

1. **Practice your demo flow** before the actual presentation
2. **Have sample customer data ready** (use seedData.js)
3. **Keep README.md open** for reference
4. **Note down any questions** you might be asked
5. **Test on the actual lab computer** before exam day
6. **Have backup plan** (screenshots/video) if tech issues occur

---

## 🎯 What Professors Look For

1. **Functionality**: All CRUD operations work
2. **UI/UX**: Clean, professional interface
3. **Code Quality**: Well-commented, organized
4. **Understanding**: You can explain your code
5. **Error Handling**: Graceful error messages
6. **Validation**: Proper input validation
7. **Security**: Password hashing, JWT tokens

---

## 📞 Quick Reference Commands

```powershell
# Start MongoDB
net start MongoDB

# Backend server
cd backend
npm run dev

# Frontend server
cd frontend
npm run dev

# Seed data
cd backend
node seedData.js

# Stop MongoDB
net stop MongoDB
```

---

**Good luck with your demo! 🚀**

Remember: Test everything before the actual presentation!
