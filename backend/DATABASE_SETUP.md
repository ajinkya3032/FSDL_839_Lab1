# Database Setup Guide

This guide will help you set up the MySQL database for the FSDL application.

## Prerequisites

1. **MySQL Server** - Install MySQL Community Server
   - Download from: https://www.mysql.com/downloads/
   - Installation steps:
     - Windows: Run the installer, use default port 3306
     - macOS: Use Homebrew `brew install mysql`
     - Linux: Use package manager `sudo apt-get install mysql-server`

2. **Node.js** - Already installed with backend

## Setup Steps

### 1. Start MySQL Server

**Windows:**
```bash
# MySQL should auto-start or start via Services
# Or use MySQL Command Line Client
```

**macOS:**
```bash
mysql.server start
```

**Linux:**
```bash
sudo service mysql start
```

### 2. Verify MySQL Connection

```bash
mysql -u root -p
# Default password on Windows is often blank or 'root'
# Press Enter if no password set
```

If successful, you'll see: `mysql>`
Type `exit` to quit.

### 3. Install Backend Dependencies

Navigate to the backend folder:
```bash
cd backend
npm install
```

### 4. Configure Database Connection

Edit `backend/.env` file with your MySQL credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root          # Change if you set a password
DB_NAME=fsdl_db
PORT=5000
NODE_ENV=development
```

### 5. Initialize Database

Run the setup script to create tables and insert sample data:
```bash
npm run setup
```

You should see:
```
✓ Database created/exists
✓ Table created/exists
✓ Categories inserted
✓ Suppliers inserted
✓ Customers inserted
✓ Products inserted
✅ Database setup completed successfully!
```

### 6. Start the Server

```bash
npm start
```

You should see:
```
✓ Inventory Analysis Backend running on http://localhost:5000
✓ Database: fsdl_db
✓ Host: localhost
```

## Database Schema

### Tables:

1. **categories** - Product categories (Electronics, Clothing, etc.)
2. **customers** - Customer information
3. **suppliers** - Supplier information and ratings
4. **products** - Product details with category and supplier references
5. **orders** - Customer orders with status tracking
6. **order_items** - Individual items within orders
7. **reviews** - Product reviews and ratings

## API Endpoints

### Suppliers
- `GET /suppliers` - Get all suppliers

### Products
- `GET /products` - Get all products (with optional filtering)
- `POST /supplier-product` - Add new product (supplier)

### Reviews & Insights
- `GET /product-insights?productId=1` - Get product insights and reviews
- `POST /reviews` - Submit a product review

### Orders
- `POST /orders` - Create new order
- `GET /orders/:customerId` - Get customer orders

### AI/ML
- `POST /predict-category` - Predict product category from image
- `POST /predict-demand` - Predict product demand

## Troubleshooting

### Connection Failed Error
```
Error: connect ECONNREFUSED
```
**Solution:** Make sure MySQL server is running. Start it with:
- Windows: Check Services app
- macOS: `mysql.server start`
- Linux: `sudo service mysql start`

### Authentication Failed Error
```
Error: ER_ACCESS_DENIED_FOR_USER
```
**Solution:** Check DB_USER and DB_PASSWORD in `.env` file match your MySQL credentials.

### Database Already Exists
```
ER_DB_CREATE_EXISTS
```
**Solution:** This is okay! The setup script uses `CREATE DATABASE IF NOT EXISTS`

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use
```
**Solution:** Change PORT in `.env` or kill the process using port 5000

## Sample Data

The setup script automatically creates:
- 5 Suppliers (ElectroWholesale, TechHub Distro, etc.)
- 5 Products (Laptop, Headphones, T-Shirt, Microwave, Robot Toy)
- 3 Sample Customers

## Backup & Restore

### Backup Database
```bash
mysqldump -u root -p fsdl_db > backup.sql
```

### Restore Database
```bash
mysql -u root -p fsdl_db < backup.sql
```

## Next Steps

1. Update React frontend components to use the new database endpoints
2. Connect Customer Dashboard to fetch real orders from `/orders/:customerId`
3. Connect Supplier Dashboard to use `/suppliers` and product listing
4. Implement review submission with form validation

## Notes

- All passwords and sensitive data should be moved to environment variables in production
- Consider adding user authentication (JWT tokens)
- Implement data validation and sanitization for security
- Add error handling and logging
