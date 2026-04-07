const mysql = require('mysql2/promise');
require('dotenv').config();

const migrateDB = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'fsdl_db'
  });

  try {
    console.log('Adding delivery_days column to products table...');

    // Check if delivery_days column exists
    const [columns] = await connection.query(`
      SHOW COLUMNS FROM products LIKE 'delivery_days'
    `);

    if (columns.length === 0) {
      // Add delivery_days column
      await connection.query(`
        ALTER TABLE products
        ADD COLUMN delivery_days INT DEFAULT 3
      `);
      console.log('✓ Added delivery_days column to products table');
    } else {
      console.log('✓ delivery_days column already exists');
    }

    // Delete products without image_url to clean up incomplete data
    console.log('Cleaning up products without images...');
    const [deleteResult] = await connection.query(`
      DELETE FROM products WHERE image_url IS NULL OR image_url = ''
    `);
    console.log(`✓ Deleted ${deleteResult.affectedRows} products without images`);

    console.log('Migration completed successfully!');
  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    await connection.end();
  }
};

migrateDB();