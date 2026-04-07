# Quick Start Guide

## 🚀 Run Everything in 3 Steps

### Step 1: Setup Database (First time only)
```bash
cd backend
npm install
npm run setup
```

### Step 2: Start Backend (Terminal 1)
```bash
cd backend
npm start
```

Press Enter. You should see:
```
✓ Inventory Analysis Backend running on http://localhost:5000
✓ Database: fsdl_db
✓ Host: localhost
```

### Step 3: Start Frontend (Terminal 2 - New)
```bash
npm start
```

Press Enter. Browser opens automatically at http://localhost:3000

## 🎯 Application Features

### Landing Page (http://localhost:3000)
- Choose between Customer Portal or Supplier Dashboard

### Customer Portal
- Upload product images
- AI-powered category recognition
- Compare suppliers in real-time
- View product ratings and reviews
- See supplier rankings by price

### Supplier Dashboard  
- Add new products to catalog
- Set pricing and quality ratings
- Get AI demand predictions
- Track market trends
- Optimize inventory

## 📝 API Endpoints

Backend runs on: **http://localhost:5000**

### Key Endpoints:
- `GET /suppliers` - Get all suppliers
- `POST /supplier-product` - Upload product
- `POST /predict-category` - Classify image
- `POST /predict-demand` - Forecast demand
- `GET /product-insights` - Product reviews
- `POST /orders` - Create order

For full API docs: See `backend/API_REFERENCE.md`

## 🗄️ Database

- **Type:** MySQL
- **Database:** fsdl_db
- **Host:** localhost (default)
- **User:** root (default)
- **Password:** root (default)

Config file: `backend/.env`

## ⚠️ If Something Goes Wrong

### Backend won't start
```bash
# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Database error
```bash
# Verify MySQL is running, then reset:
cd backend
npm run setup
```

### CORS/Connection errors
1. Ensure backend is running on port 5000
2. Check `backend/.env` for correct credentials
3. Verify MySQL service is running

## 📁 File Structure

```
fsdl-app/
├── src/
│   ├── services/api.js          ← API service layer
│   ├── pages/CustomerDashboard.js
│   └── pages/SupplierDashboard.js
├── backend/
│   ├── server.js                ← Express app
│   ├── db.js                    ← MySQL connection
│   ├── setup-db.js              ← Database init
│   ├── .env                     ← Environment vars
│   └── DATABASE_SETUP.md        ← DB docs
└── SETUP_GUIDE.md               ← Detailed guide
```

## 🔧 Make Changes

- **Frontend code** → Auto-reloads (http://localhost:3000)
- **Backend code** → Restart: Ctrl+C, then `npm start`
- **Database schema** → Modify `setup-db.js`, run `npm run setup`

## ✅ What's Included

✓ React frontend with Dashboard pages
✓ Express backend with API endpoints
✓ MySQL database with 7 tables
✓ AI/ML endpoints (category prediction, demand forecast)
✓ Product upload with image support
✓ Supplier comparison
✓ Reviews and ratings
✓ Real-time demand analysis

## 🎓 Tech Stack

- **Frontend:** React, React Router, Axios, Lucide Icons
- **Backend:** Node.js, Express, Multer
- **Database:** MySQL, mysql2
- **AI/ML:** Mock predictions (ready for integration)

---

Ready to test? Open http://localhost:3000 in your browser! 🎉
