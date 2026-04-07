const mysql = require('mysql2/promise');
require('dotenv').config();

const initDB = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root'
  });

  try {
    // Drop database if exists
    await connection.query(`DROP DATABASE IF EXISTS fsdl_db`);
    console.log('✓ Database dropped');
    
    // Create database
    await connection.query(`CREATE DATABASE IF NOT EXISTS fsdl_db`);
    console.log('✓ Database created/exists');

    // Use the database
    await connection.query(`USE fsdl_db`);

    // Create tables
    const tables = [
      // Categories table
      `CREATE TABLE IF NOT EXISTS categories (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      // Customers table
      `CREATE TABLE IF NOT EXISTS customers (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(20),
        address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      // Suppliers table
      `CREATE TABLE IF NOT EXISTS suppliers (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE,
        phone VARCHAR(20),
        address TEXT,
        rating DECIMAL(3,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      // Products table
      `CREATE TABLE IF NOT EXISTS products (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(150) NOT NULL,
        category_id INT NOT NULL,
        supplier_id INT NOT NULL,
        supplier_name VARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        rating DECIMAL(3,2) DEFAULT 4.0,
        description TEXT,
        image_url VARCHAR(255),
        delivery_days INT DEFAULT 3,
        stock INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id),
        FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
      )`,

      // Orders table
      `CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        customer_id INT NOT NULL,
        supplier_id INT NOT NULL,
        order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        total_price DECIMAL(10,2) NOT NULL,
        status ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
        FOREIGN KEY (customer_id) REFERENCES customers(id),
        FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
      )`,

      // Order items table
      `CREATE TABLE IF NOT EXISTS order_items (
        id INT PRIMARY KEY AUTO_INCREMENT,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )`,

      // Reviews/Ratings table
      `CREATE TABLE IF NOT EXISTS reviews (
        id INT PRIMARY KEY AUTO_INCREMENT,
        product_id INT NOT NULL,
        customer_id INT NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (customer_id) REFERENCES customers(id)
      )`
    ];

    for (const table of tables) {
      await connection.execute(table);
      console.log('✓ Table created/exists');
    }

    // Insert sample data
    await connection.execute(`
      INSERT IGNORE INTO categories (name, description) VALUES
      ('Electronics', 'Electronic devices and gadgets'),
      ('Clothing', 'Apparel and fashion items'),
      ('Home Appliances', 'Kitchen and home appliances'),
      ('Toys', 'Toys and games'),
      ('Books', 'Books and reading materials')
    `);
    console.log('✓ Categories inserted');

    await connection.execute(`
      INSERT IGNORE INTO suppliers (name, rating) VALUES
      ('ElectroWholesale', 4.8),
      ('TechHub Distro', 4.5),
      ('Global Supply Co.', 4.2),
      ('Prime Vendors', 4.7),
      ('Value Electronics', 4.3)
    `);
    console.log('✓ Suppliers inserted');

    await connection.execute(`
      INSERT IGNORE INTO customers (name, email) VALUES
      ('John Doe', 'john@example.com'),
      ('Jane Smith', 'jane@example.com'),
      ('Bob Johnson', 'bob@example.com')
    `);
    console.log('✓ Customers inserted');

    await connection.execute(`
      INSERT IGNORE INTO products (name, category_id, supplier_id, price, rating, description, delivery_days) VALUES
      ('Gaming Laptop', 1, 1, 799.99, 4.5, 'High-performance gaming laptop with RTX graphics, perfect for gaming and content creation', 3),
      ('Wireless Headphones', 1, 2, 149.99, 4.2, 'Premium wireless headphones with noise cancellation and 30-hour battery life', 2),
      ('Cotton T-Shirt', 2, 3, 29.99, 4.0, 'Comfortable 100% cotton t-shirt available in multiple colors and sizes', 5),
      ('Countertop Microwave', 3, 4, 199.99, 4.3, '700W countertop microwave with digital controls and multiple cooking presets', 7),
      ('Educational Robot Toy', 4, 5, 49.99, 4.7, 'Interactive robot toy that teaches coding basics and problem-solving skills', 4),
      ('Bluetooth Speaker', 1, 1, 79.99, 4.1, 'Portable Bluetooth speaker with waterproof design and 360-degree sound', 3),
      ('Denim Jeans', 2, 3, 69.99, 4.4, 'Classic denim jeans with comfortable fit and durable construction', 6),
      ('Coffee Maker', 3, 4, 129.99, 4.6, 'Programmable coffee maker with thermal carafe and brew strength control', 5),
      ('Building Blocks Set', 4, 5, 34.99, 4.8, 'Creative building blocks set that encourages imagination and fine motor skills', 4)
    `);
    console.log('✓ Products inserted');

    console.log('✅ Database setup completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Database setup error:', err);
    process.exit(1);
  } finally {
    await connection.end();
  }
};

initDB();
