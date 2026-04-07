# API Reference Guide

## Base URL
```
http://localhost:5000
```

## Authentication
Currently no authentication. Add JWT tokens in future versions.

---

## Endpoints

### GET /suppliers
Get all suppliers with their ratings.

**Response:**
```json
[
  {
    "id": 1,
    "name": "ElectroWholesale",
    "rating": 4.8
  },
  {
    "id": 2,
    "name": "TechHub Distro",
    "rating": 4.5
  }
]
```

---

### GET /products
Get all products with filtering options.

**Query Parameters:**
- `categoryId` (optional) - Filter by category ID
- `supplierId` (optional) - Filter by supplier ID
- `limit` (optional) - Limit results (default: 50)

**Example:**
```
GET /products?categoryId=1&limit=20
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Laptop",
    "price": 799.99,
    "category_id": 1,
    "supplier_id": 1,
    "category": "Electronics",
    "supplier": "ElectroWholesale",
    "supplier_rating": 4.8
  }
]
```

---

### POST /supplier-product
Add a new product (supplier upload).

**Request:**
```json
{
  "name": "Product Name",
  "price": 299.99,
  "rating": 4.5,
  "category_id": 1,
  "supplier_id": 1,
  "description": "Product description"
}
```

**File:** Upload image via multipart/form-data

**Response:**
```json
{
  "success": true,
  "productId": 123,
  "message": "Product successfully uploaded to system"
}
```

---

### GET /product-insights
Get product reviews, ratings, and insights.

**Query Parameters:**
- `productId` (optional) - Specific product ID (default: 1)

**Response:**
```json
{
  "averageRating": 4.6,
  "reviewCount": 15,
  "reviews": [
    {
      "rating": 5,
      "comment": "Great product!"
    },
    {
      "rating": 4,
      "comment": "Good value"
    }
  ],
  "pros": [
    "High quality and durability",
    "Excellent value for money"
  ],
  "cons": [
    "Limited color options",
    "Slightly higher price point"
  ]
}
```

---

### POST /reviews
Submit a product review.

**Request:**
```json
{
  "productId": 1,
  "customerId": 1,
  "rating": 5,
  "comment": "Excellent product!"
}
```

**Response:**
```json
{
  "success": true,
  "reviewId": 45
}
```

---

### POST /orders
Create a new order.

**Request:**
```json
{
  "customerId": 1,
  "supplierId": 1,
  "totalPrice": 1599.98,
  "items": [
    {
      "productId": 1,
      "quantity": 2,
      "unitPrice": 799.99
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "orderId": 12
}
```

---

### GET /orders/:customerId
Get all orders for a customer.

**Example:**
```
GET /orders/1
```

**Response:**
```json
[
  {
    "id": 12,
    "order_date": "2024-01-15T10:30:00.000Z",
    "total_price": 1599.98,
    "status": "pending",
    "supplier_name": "ElectroWholesale"
  },
  {
    "id": 11,
    "order_date": "2024-01-10T14:20:00.000Z",
    "total_price": 299.99,
    "status": "delivered",
    "supplier_name": "TechHub Distro"
  }
]
```

---

### POST /predict-category
Predict product category from image using ML model.

**File:** Upload image via multipart/form-data

**Response:**
```json
{
  "category": "Electronics"
}
```

---

### POST /predict-demand
Predict product demand based on price and rating.

**Request:**
```json
{
  "price": 299.99,
  "rating": 4.5
}
```

**Response:**
```json
{
  "demand": 75
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Missing required fields"
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to fetch suppliers"
}
```

---

## Status Codes

- `200` - Success
- `400` - Bad Request (invalid input)
- `500` - Internal Server Error

---

## Headers

Required headers for all requests:
```
Content-Type: application/json
```

For file uploads:
```
Content-Type: multipart/form-data
```

---

## Rate Limiting

Currently no rate limiting. Add in production.

---

## CORS

Enabled for all origins. Restrict in production.
