const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads')); // Serve uploaded images

// Setup Multer for image upload parsing
const upload = multer({ dest: 'uploads/' });

// ROUTES

// 1. POST /predict-category
// Attempts to predict category from product name or image filename; falls back to a mock result.
app.post('/predict-category', upload.single('image'), async (req, res) => {
  const productName = req.body.productName || req.body.name || (req.file && req.file.originalname) || '';

  if (!req.file && !productName) {
    return res.status(400).json({ error: 'No image uploaded or product name provided' });
  }

  try {
    if (productName) {
      const searchName = `%${productName.replace(/%/g, '')}%`;
      const [products] = await pool.query(
        `SELECT c.name AS category
         FROM products p
         JOIN categories c ON p.category_id = c.id
         WHERE p.name LIKE ?
         LIMIT 1`,
        [searchName]
      );

      if (products.length > 0) {
        return res.json({ category: products[0].category });
      }
    }
  } catch (err) {
    console.error('Category lookup error:', err);
  }

  const categories = ['Electronics', 'Clothing', 'Home Appliances', 'Toys', 'Books'];
  const predictedCategory = categories[Math.floor(Math.random() * categories.length)];
  res.json({ category: predictedCategory });
});

// 2. GET /suppliers
// Returns list of suppliers from database
app.get('/suppliers', async (req, res) => {
  try {
    const [suppliers] = await pool.query(
      `SELECT s.id, s.name, s.rating,
              COALESCE(MIN(p.price), 0) AS price
       FROM suppliers s
       LEFT JOIN products p ON p.supplier_id = s.id
       GROUP BY s.id, s.name, s.rating`
    );
    res.json(suppliers);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch suppliers' });
  }
});

// 3. GET /categories
// Returns list of categories from database
app.get('/categories', async (req, res) => {
  try {
    const [categories] = await pool.query('SELECT id, name FROM categories ORDER BY name');
    res.json(categories);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// 4. POST /supplier-product
// Captures product data from a supplier and saves to database
app.post('/supplier-product', upload.single('image'), async (req, res) => {
  const { name, price, rating, delivery_days, category_name, supplier_name, description } = req.body;
  
  console.log('=== SUPPLIER-PRODUCT REQUEST ===');
  console.log('Body:', { name, price, rating, delivery_days, category_name, supplier_name, description });
  console.log('File:', req.file);
  console.log('================================');
  
  if (!name || !price || !rating || !delivery_days || !category_name || !supplier_name) {
    console.log('Validation failed - missing fields');
    return res.status(400).json({ error: 'Missing required fields: name, price, rating, delivery_days, category_name, supplier_name' });
  }

  try {
    // Check if category exists, create if not
    let [categoryResult] = await pool.query('SELECT id FROM categories WHERE name = ?', [category_name.trim()]);
    let categoryId;
    
    if (categoryResult.length === 0) {
      // Create new category
      console.log('Creating new category:', category_name);
      const [newCategory] = await pool.query('INSERT INTO categories (name) VALUES (?)', [category_name.trim()]);
      categoryId = newCategory.insertId;
      console.log('New category ID:', categoryId);
    } else {
      categoryId = categoryResult[0].id;
      console.log('Using existing category ID:', categoryId);
    }

    // Check if supplier exists, create if not
    let [supplierResult] = await pool.query('SELECT id FROM suppliers WHERE name = ?', [supplier_name.trim()]);
    let supplierId;
    
    if (supplierResult.length === 0) {
      // Create new supplier with default rating
      console.log('Creating new supplier:', supplier_name);
      const [newSupplier] = await pool.query('INSERT INTO suppliers (name, rating) VALUES (?, ?)', [supplier_name.trim(), 4.0]);
      supplierId = newSupplier.insertId;
      console.log('New supplier ID:', supplierId);
    } else {
      supplierId = supplierResult[0].id;
      console.log('Using existing supplier ID:', supplierId);
    }

    const imageUrl = req.file ? req.file.path : null;
    console.log('Inserting product with image URL:', imageUrl);
    
    // Debug: Check table schema
    console.log('Checking products table schema...');
    const [schema] = await pool.query('DESCRIBE products');
    console.log('Products table columns:', schema.map(col => `${col.Field} (${col.Type})`).join(', '));
    
    const [result] = await pool.query(
      'INSERT INTO products (name, category_id, supplier_id, supplier_name, price, rating, delivery_days, description, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, categoryId, supplierId, supplier_name.trim(), price, rating, delivery_days, description || null, imageUrl]
    );
    
    console.log('Product inserted with ID:', result.insertId);
    res.json({ success: true, productId: result.insertId, message: 'Product successfully uploaded to system' });
  } catch (err) {
    console.error('=== DATABASE ERROR ===');
    console.error('Error message:', err.message);
    console.error('Error code:', err.code);
    console.error('Error SQL:', err.sql);
    console.error('Full error:', err);
    console.error('=====================');
    res.status(500).json({ error: 'Failed to save product: ' + err.message });
  }
});

// 4. POST /predict-demand
// Mocks a deep learning demand prediction model based on price and rating
app.post('/predict-demand', (req, res) => {
  const { price, rating } = req.body;
  
  if (!price || !rating) {
    return res.status(400).json({ error: 'Price and rating are required for demand prediction' });
  }

  const numericPrice = parseFloat(price);
  const numericRating = parseFloat(rating);

  // Simple heuristic for mock: High rating and lower price generally gives higher demand.
  // We'll map rating 1-5 to a baseline, then adjust by price.
  let demandBase = (numericRating / 5) * 80; // max 80 from rating
  let priceDiscount = numericPrice < 100 ? 20 : (numericPrice < 300 ? 10 : 0);
  
  let predictedDemand = Math.min(100, Math.max(0, Math.round(demandBase + priceDiscount)));

  res.json({ demand: predictedDemand });
});

// 5. GET /product-insights
// Returns product insights and ratings from database
app.get('/product-insights', async (req, res) => {
  try {
    const productId = req.query.productId || 1;
    
    // Get average rating
    const [ratingData] = await pool.query(
      'SELECT COUNT(*) as count, AVG(rating) as avgRating FROM reviews WHERE product_id = ?',
      [productId]
    );
    
    // Get reviews
    const [reviews] = await pool.query(
      'SELECT rating, comment FROM reviews WHERE product_id = ? ORDER BY created_at DESC LIMIT 10',
      [productId]
    );
    
    const averageRating = ratingData[0].avgRating ? parseFloat(ratingData[0].avgRating).toFixed(1) : 0;
    
    const insights = {
      averageRating: parseFloat(averageRating),
      reviewCount: ratingData[0].count,
      reviews: reviews,
      pros: [
        'High quality and durability',
        'Excellent value for money',
        'Great customer support'
      ],
      cons: [
        'Limited color options',
        'Slightly higher price point'
      ]
    };
    
    res.json(insights);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch product insights' });
  }
});

// 6. GET /products
// Get all products with optional filtering and search
app.get('/products', async (req, res) => {
  try {
    const { categoryId, supplierId, search, limit } = req.query;
    console.log('=== PRODUCTS SEARCH ===');
    console.log('Query params:', { categoryId, supplierId, search, limit });
    
    let query = `
      SELECT p.id, p.name, p.price, p.rating, p.category_id, p.supplier_id, p.supplier_name, p.delivery_days, p.image_url, p.description,
             c.name as category, s.name as supplier
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN suppliers s ON p.supplier_id = s.id
    `;
    let params = [];
    let where = [];

    if (categoryId) {
      where.push('p.category_id = ?');
      params.push(categoryId);
    }
    if (supplierId) {
      where.push('p.supplier_id = ?');
      params.push(supplierId);
    }
    if (search) {
      where.push('(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ? OR s.name LIKE ?)');
      const searchPattern = `%${search.replace(/%/g, '')}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
      console.log('Search pattern:', searchPattern);
    }

    if (where.length > 0) {
      query += ' WHERE ' + where.join(' AND ');
    }

    query += ' LIMIT ?';
    params.push(parseInt(limit) || 50);
    
    console.log('Final query:', query);
    console.log('Query params:', params);

    const [products] = await pool.query(query, params);
    res.json(products);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// 7. POST /reviews
// Submit a review for a product
app.post('/reviews', async (req, res) => {
  try {
    const { productId, customerId, rating, comment } = req.body;
    
    if (!productId || !customerId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Invalid review data' });
    }
    
    const [result] = await pool.query(
      'INSERT INTO reviews (product_id, customer_id, rating, comment) VALUES (?, ?, ?, ?)',
      [productId, customerId, rating, comment || null]
    );
    
    res.json({ success: true, reviewId: result.insertId });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// 8. POST /orders
// Create a new order
app.post('/orders', async (req, res) => {
  try {
    const { customerId, supplierId, items, totalPrice } = req.body;
    
    if (!customerId || !supplierId || !items || items.length === 0) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const [orderResult] = await pool.query(
      'INSERT INTO orders (customer_id, supplier_id, total_price, status) VALUES (?, ?, ?, ?)',
      [customerId, supplierId, totalPrice, 'pending']
    );
    
    const orderId = orderResult.insertId;
    
    // Insert order items
    for (const item of items) {
      await pool.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, item.productId, item.quantity, item.unitPrice]
      );
    }
    
    res.json({ success: true, orderId: orderId });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// 9. GET /orders/:customerId
// Get customer orders
app.get('/orders/:customerId', async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.id, o.order_date, o.total_price, o.status, 
              s.name as supplier_name
       FROM orders o
       JOIN suppliers s ON o.supplier_id = s.id
       WHERE o.customer_id = ?
       ORDER BY o.order_date DESC`,
      [req.params.customerId]
    );
    
    res.json(orders);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// 10. GET /product/:id
// Get product details by ID
app.get('/product/:id', async (req, res) => {
  try {
    const [products] = await pool.query(
      `SELECT p.id, p.name, p.price, p.rating, p.category_id, p.supplier_id, p.supplier_name, 
              p.delivery_days, p.image_url, p.description, p.created_at,
              c.name as category, s.name as supplier
       FROM products p
       JOIN categories c ON p.category_id = c.id
       JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.id = ?`,
      [req.params.id]
    );
    
    if (products.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(products[0]);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// 11. PUT /product/:id
// Update product details
app.put('/product/:id', upload.single('image'), async (req, res) => {
  try {
    const { name, price, rating, delivery_days, description, supplier_name } = req.body;
    const productId = req.params.id;
    
    console.log('=== UPDATE PRODUCT REQUEST ===');
    console.log('Product ID:', productId);
    console.log('Body:', { name, price, rating, delivery_days, description });
    console.log('File:', req.file);
    console.log('==============================');
    
    // Build update query based on provided fields
    let updateFields = [];
    let updateValues = [];
    
    if (name) { updateFields.push('name = ?'); updateValues.push(name); }
    if (price) { updateFields.push('price = ?'); updateValues.push(price); }
    if (rating) { updateFields.push('rating = ?'); updateValues.push(rating); }
    if (delivery_days) { updateFields.push('delivery_days = ?'); updateValues.push(delivery_days); }
    if (description !== undefined) { updateFields.push('description = ?'); updateValues.push(description); }
    if (req.file) { updateFields.push('image_url = ?'); updateValues.push(req.file.path); }
    
    if (updateFields.length === 0) {
      console.log('No fields to update');
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    updateValues.push(productId);
    
    const query = `UPDATE products SET ${updateFields.join(', ')} WHERE id = ?`;
    console.log('Update query:', query);
    
    const [result] = await pool.query(query, updateValues);
    
    if (result.affectedRows === 0) {
      console.log('Product not found:', productId);
      return res.status(404).json({ error: 'Product not found' });
    }
    
    console.log('Product updated successfully');
    res.json({ success: true, message: 'Product updated successfully' });
  } catch (err) {
    console.error('=== UPDATE ERROR ===');
    console.error('Error message:', err.message);
    console.error('Full error:', err);
    console.error('====================');
    res.status(500).json({ error: 'Failed to update product: ' + err.message });
  }
});

// 12. DELETE /product/:id
// Delete a product from the database
app.delete('/product/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    
    console.log('=== DELETE PRODUCT REQUEST ===');
    console.log('Product ID:', productId);
    console.log('=============================');
    
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [productId]);
    
    if (result.affectedRows === 0) {
      console.log('Product not found:', productId);
      return res.status(404).json({ error: 'Product not found' });
    }
    
    console.log('Product deleted successfully');
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    console.error('=== DELETE ERROR ===');
    console.error('Error message:', err.message);
    console.error('Full error:', err);
    console.error('====================');
    res.status(500).json({ error: 'Failed to delete product: ' + err.message });
  }
});

// 13. GET /test
// Test API connectivity
app.get('/test', (req, res) => {
  console.log('=== TEST ENDPOINT HIT ===');
  console.log('Request received at /test');
  console.log('==========================');
  res.json({ 
    success: true, 
    message: 'API is working!', 
    timestamp: new Date().toISOString(),
    server: 'Inventory Analysis Backend',
    port: PORT
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✓ Inventory Analysis Backend running on http://localhost:${PORT}`);
  console.log(`✓ Database: ${process.env.DB_NAME || 'fsdl_db'}`);
  console.log(`✓ Host: ${process.env.DB_HOST || 'localhost'}`);
});
