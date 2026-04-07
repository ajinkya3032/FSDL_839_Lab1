import axios from 'axios';

const API_BASE = 'http://localhost:5000';

// Create axios instance with error handling
const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Response Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method,
      data: error.response?.data
    });
    return Promise.reject(error);
  }
);

// API service functions
export const apiService = {
  // Suppliers
  getSuppliers: () => api.get('/suppliers'),
  
  // Categories
  getCategories: () => api.get('/categories'),
  
  // Products
  getProducts: (categoryId, supplierId, limit, search) => {
    const params = new URLSearchParams();
    if (categoryId) params.append('categoryId', categoryId);
    if (supplierId) params.append('supplierId', supplierId);
    if (search) params.append('search', search);
    if (limit) params.append('limit', limit);
    return api.get('/products', { params });
  },
  
  // Product Insights & Reviews
  getProductInsights: (productId) => {
    const params = { productId: productId || 1 };
    return api.get('/product-insights', { params });
  },
  
  submitReview: (reviewData) => api.post('/reviews', reviewData),
  
  // Category Prediction
  predictCategory: (formData) => 
    api.post('/predict-category', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  // Demand Prediction
  predictDemand: (price, rating) => 
    api.post('/predict-demand', { price, rating }),
  
  // Supplier Product Upload
  uploadProduct: (productData, imageFile) => {
    console.log('=== UPLOAD PRODUCT API CALL ===');
    console.log('Product data received:', productData);
    console.log('Image file received:', imageFile);
    
    const formData = new FormData();
    formData.append('name', productData.name);
    formData.append('price', productData.price);
    formData.append('rating', productData.rating);
    formData.append('delivery_days', productData.delivery_days);
    formData.append('category_name', productData.category_name);
    formData.append('supplier_name', productData.supplier_name);
    formData.append('description', productData.description || '');
    if (imageFile) {
      formData.append('image', imageFile);
      console.log('Image file appended to form data');
    }
    
    console.log('FormData contents:');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }
    
    console.log('Making request to:', API_BASE + '/supplier-product');
    
    return api.post('/supplier-product', formData);
  },
  
  // Get products by supplier
  getProductsBySupplier: (supplierName) => {
    const params = { supplierId: supplierName };
    return api.get('/products', { params });
  },
  
  // Get single product
  getProduct: (productId) => api.get(`/product/${productId}`),
  
  // Update product
  updateProduct: (productId, productData, imageFile) => {
    const formData = new FormData();
    formData.append('name', productData.name);
    formData.append('price', productData.price);
    formData.append('rating', productData.rating);
    formData.append('delivery_days', productData.delivery_days);
    formData.append('description', productData.description || '');
    if (imageFile) formData.append('image', imageFile);
    
    console.log('Sending to PUT /product/' + productId, {
      name: productData.name,
      price: productData.price,
      rating: productData.rating,
      delivery_days: productData.delivery_days,
      hasImage: !!imageFile
    });
    
    return api.put(`/product/${productId}`, formData);
  },
  
  // Delete product
  deleteProduct: (productId) => api.delete(`/product/${productId}`),
  
  // Test API Connection
  testConnection: () => {
    console.log('=== TESTING API CONNECTION ===');
    console.log('Making test request to:', API_BASE + '/test');
    return api.get('/test');
  },
  
  // Orders
  createOrder: (orderData) => api.post('/orders', orderData),
  getOrders: (customerId) => api.get(`/orders/${customerId}`),
};

export default api;
