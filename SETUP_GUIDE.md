# FSDL App - Full Stack Setup Guide

This guide will help you run the complete FSDL application with React frontend and Express backend with MySQL database.

## Project Structure

```
fsdl-app/
├── frontend (React)
│   ├── src/
│   │   ├── pages/          # Customer & Supplier Dashboards
│   │   ├── components/     # Header component
│   │   └── services/       # API service layer
│   ├── package.json
│   └── public/
│
├── backend (Express)
│   ├── server.js           # Main backend server
│   ├── db.js               # Database connection pool
│   ├── setup-db.js         # Database initialization script
│   ├── .env                # Environment variables
│   ├── package.json
│   └── DATABASE_SETUP.md   # Database setup details
```

## Prerequisites

1. **Node.js & npm** - [Download](https://nodejs.org/)
2. **MySQL Server** - [Download](https://www.mysql.com/downloads/)
3. **Git** (optional) - For version control

## Installation Steps

### Step 1: Verify MySQL is Running

**Windows:**
```bash
# Check if MySQL service is running
services.msc
# Look for "MySQL80" or similar service and ensure it's running
```

**macOS:**
```bash
mysql.server status
# If not running:
mysql.server start
```

**Linux:**
```bash
sudo service mysql status
# If not running:
sudo service mysql start
```

### Step 2: Test MySQL Connection

```bash
mysql -u root -p
# Press Enter if no password, or enter your password
```

Once connected (you see `mysql>`):
```sql
SHOW DATABASES;
exit
```

### Step 3: Setup Backend Database

Navigate to the backend directory:
```bash
cd fsdl-app/backend
npm install
```

Initialize the database:
```bash
npm run setup
```

**Expected output:**
```
✓ Database created/exists
✓ Table created/exists (×8)
✓ Categories inserted
✓ Suppliers inserted
✓ Customers inserted
✓ Products inserted
✅ Database setup completed successfully!
```

### Step 4: Configure Environment

The backend `.env` file is already configured:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root
DB_NAME=fsdl_db
PORT=5000
NODE_ENV=development
```

**If you have a different MySQL password:**
Edit `backend/.env`:
```env
DB_PASSWORD=your_password_here
```

### Step 5: Start the Backend Server

From the `backend` directory:
```bash
npm start
```

**Expected output:**
```
✓ Inventory Analysis Backend running on http://localhost:5000
✓ Database: fsdl_db
✓ Host: localhost
```

✅ Backend is now running on **http://localhost:5000**

### Step 6: Start the Frontend (in a new terminal)

From the root `fsdl-app` directory:
```bash
npm start
```

**Expected output:**
```
Compiled successfully!

You can now view fsdl-app in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

✅ Frontend is now running on **http://localhost:3000**

## Accessing the Application

Open your browser and go to:
```
http://localhost:3000
```

### Features:

1. **Landing Page** - Choose your role (Customer or Supplier)
2. **Customer Dashboard** - Upload images for product classification, view supplier comparisons
3. **Supplier Dashboard** - Add new products to catalog, forecast market demand

## API Endpoints

The frontend communicates with these backend endpoints:

- `GET /suppliers` - Fetch all suppliers
- `GET /products` - Fetch products with filters
- `POST /supplier-product` - Upload new product
- `POST /predict-category` - AI image classification
- `POST /predict-demand` - Demand prediction
- `GET /product-insights` - Get product reviews and ratings
- `POST /reviews` - Submit product review
- `POST /orders` - Create order
- `GET /orders/:customerId` - Fetch customer orders

See [backend/API_REFERENCE.md](backend/API_REFERENCE.md) for detailed API documentation.

## Troubleshooting

### Issue: "Can't connect to MySQL server"
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution:**
1. Verify MySQL is running
2. Check database credentials in `backend/.env`
3. Restart MySQL service:
   - Windows: Services app → MySQL → Restart
   - macOS: `mysql.server restart`
   - Linux: `sudo service mysql restart`

### Issue: "Port 5000 already in use"
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:**
- Kill the process using port 5000:
  - Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
  - macOS/Linux: `lsof -ti:5000 | xargs kill -9`
- Or change PORT in `backend/.env` to 5001, 5002, etc.

### Issue: "Backend API not responding"
**Solution:**
1. Verify backend is running: `npm start` in `backend/` folder
2. Check console for errors
3. Ensure both frontend and backend are running simultaneously

### Issue: "Database tables not created"
**Solution:**
```bash
cd backend
npm run setup
```

### Issue: "Frontend won't compile"
**Solution:**
```bash
# Clear cache and reinstall dependencies
rm -rf node_modules package-lock.json
npm install
npm start
```

## File Structure Details

### Frontend Files

**src/services/api.js** - Centralized API service:
- Handles all HTTP requests to backend
- Error handling and request formatting
- Used by all React components

**src/pages/CustomerDashboard.js** - Customer interface:
- Image upload for product classification
- Supplier comparison table
- Product insights display

**src/pages/SupplierDashboard.js** - Supplier interface:
- Product onboarding form
- Demand prediction visualization
- Real-time market analysis

### Backend Files

**server.js** - Main Express server:
- Route handlers for all API endpoints
- Database queries integration
- Error handling

**db.js** - Database connection:
- MySQL connection pool
- Connection testing

**setup-db.js** - Database initialization:
- Creates database and tables
- Inserts sample data
- One-time setup script

## Database Schema

### Tables:

1. **categories** - Product categories (Electronics, Clothing, etc.)
2. **suppliers** - Supplier information and ratings  
3. **customers** - Customer data
4. **products** - Product details with foreign keys to categories and suppliers
5. **orders** - Customer orders
6. **order_items** - Line items in orders
7. **reviews** - Product ratings and comments

For detailed schema, see [backend/DATABASE_SETUP.md](backend/DATABASE_SETUP.md)

## Development Workflow

### Making Changes

1. **Frontend changes** - Changes reload automatically (hot reload)
2. **Backend changes** - Restart: Stop (`Ctrl+C`) and run `npm start` again
3. **Database changes** - Modify schema and re-run `npm run setup`

### Testing API Endpoints

Use Postman or curl:

```bash
# Get all suppliers
curl http://localhost:5000/suppliers

# Get products
curl http://localhost:5000/products

# Get product insights
curl http://localhost:5000/product-insights?productId=1
```

## Production Considerations

Before deploying to production:

1. **Environment Variables** - Use secure `.env` files (don't commit credentials)
2. **Database** - Use managed database service (AWS RDS, etc.)
3. **Authentication** - Add JWT token-based auth
4. **CORS** - Restrict to specific domains
5. **Error Handling** - Add comprehensive logging
6. **HTTPS** - Enable SSL/TLS certificates
7. **Input Validation** - Sanitize all user inputs

## Next Steps

1. Test all features in both dashboards
2. Try uploading a product as a supplier
3. Check demand predictions
4. View product insights
5. Create orders and reviews

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review error messages in browser console (F12)
3. Check terminal output for backend errors
4. Verify all prerequisites are installed

---

Happy coding! 🚀
