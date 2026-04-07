import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, CheckCircle, PackagePlus, AlertCircle, Star, DollarSign, Truck, Edit2, Trash2, ShoppingBag } from 'lucide-react';
import { apiService } from '../services/api';
import Header from '../components/Header';

const SupplierDashboard = () => {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [rating, setRating] = useState('');
  const [deliveryDays, setDeliveryDays] = useState('3');
  const [categoryName, setCategoryName] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [submitStatus, setSubmitStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // New state for seller panel
  const [selectedSeller, setSelectedSeller] = useState('');
  const [sellerProducts, setSellerProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [deleteStatus, setDeleteStatus] = useState(null);

  const fileInputRef = useRef(null);

  // Load categories and suppliers on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [categoriesRes, suppliersRes] = await Promise.all([
          apiService.getCategories(),
          apiService.getSuppliers()
        ]);
        // Ensure we have arrays - access .data from axios response
        const cats = Array.isArray(categoriesRes.data) ? categoriesRes.data : [];
        const supps = Array.isArray(suppliersRes.data) ? suppliersRes.data : [];
        setCategories(cats);
        setSuppliers(supps);
        // Auto-select first supplier
        if (supps.length > 0) {
          setSelectedSeller(supps[0].name);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        // Fallback to mock data if API fails
        const mockCategories = [
          { id: 1, name: 'Electronics' },
          { id: 2, name: 'Clothing' },
          { id: 3, name: 'Home Appliances' },
          { id: 4, name: 'Toys' },
          { id: 5, name: 'Books' }
        ];
        setCategories(mockCategories);

        const mockSuppliers = [
          { id: 1, name: 'Amazon' },
          { id: 2, name: 'Flipkart' },
          { id: 3, name: 'Alibaba' },
          { id: 4, name: 'eBay' },
          { id: 5, name: 'Walmart' }
        ];
        setSuppliers(mockSuppliers);
        setSelectedSeller('Amazon');
      }
    };
    loadData();
  }, []);

  // Fetch products when seller changes
  useEffect(() => {
    if (selectedSeller) {
      loadSellerProducts();
    }
  }, [selectedSeller]);

  const loadSellerProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await apiService.getProducts(null, null, 100, '');
      // Filter products by supplier name
      const filtered = res.data.filter(p => p.supplier_name === selectedSeller);
      setSellerProducts(filtered.map(product => ({
        ...product,
        price: Number(product.price ?? 0) || 0,
        deliveryDays: product.delivery_days || 3,
        imageUrl: product.image_url ? `http://localhost:5000/${product.image_url}` : null
      })));
    } catch (error) {
      console.error('Failed to load seller products:', error);
      setSellerProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this product? This cannot be undone.');
    if (!confirmDelete) return;
    
    try {
      console.log('Deleting product:', productId);
      const response = await apiService.deleteProduct(productId);
      console.log('Delete response:', response);
      
      setDeleteStatus({ 
        success: true, 
        message: 'Product deleted successfully!' 
      });
      
      // Reload products after a short delay
      setTimeout(async () => {
        await loadSellerProducts();
        setDeleteStatus(null);
      }, 1000);
      
    } catch (error) {
      console.error('Delete error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      
      const errorMsg = error.response?.data?.error || error.message || 'Failed to delete product';
      setDeleteStatus({ 
        success: false, 
        message: errorMsg
      });
      
      // Keep error visible for 4 seconds
      setTimeout(() => setDeleteStatus(null), 4000);
    }
  };

  const handleEditProduct = (product) => {
    console.log('Editing product:', product);
    try {
      setEditingProductId(product.id);
      setProductName(product.name || '');
      setDescription(product.description || '');
      setPrice((product.price !== undefined && product.price !== null) ? product.price.toString() : '');
      setRating((product.rating !== undefined && product.rating !== null) ? product.rating.toString() : '');
      setDeliveryDays((product.deliveryDays !== undefined && product.deliveryDays !== null) ? product.deliveryDays.toString() : '3');
      setCategoryName(product.category || '');
      setSupplierName(selectedSeller);
      if (product.imageUrl) {
        setPreview(product.imageUrl);
      } else {
        setPreview(null);
      }
      setImage(null);
      // Scroll to form
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error('Error in handleEditProduct:', error);
      setSubmitStatus({ success: false, message: 'Error loading product data' });
    }
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setProductName('');
    setDescription('');
    setPrice('');
    setRating('');
    setDeliveryDays('3');
    setCategoryName('');
    setImage(null);
    setPreview(null);
    setSubmitStatus(null);
  };

  // Test API connectivity
  const testAPIConnection = async () => {
    try {
      console.log('Testing API connection...');
      const response = await apiService.testConnection();
      console.log('API test successful:', response.data);
      alert('✅ API connection successful! Backend is reachable.\n\nResponse: ' + JSON.stringify(response.data, null, 2));
    } catch (error) {
      console.error('API test failed:', error);
      alert('❌ API connection failed: ' + error.message + '\n\nCheck that the backend server is running on port 5000.');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('=== FORM SUBMIT STARTED ===');
    console.log('Selected seller:', selectedSeller);
    console.log('Form data:', {
      productName,
      price,
      rating,
      categoryName,
      deliveryDays,
      description
    });
    
    if (!selectedSeller) {
      setSubmitStatus({ success: false, message: 'Please enter your store name in the left panel' });
      return;
    }
    
    if (!productName || !price || !rating || !categoryName || !deliveryDays) {
      setSubmitStatus({ success: false, message: 'Please fill in all required fields' });
      return;
    }
    
    setSubmitting(true);
    setSubmitStatus(null);
    
    try {
      if (editingProductId) {
        // Update existing product
        console.log('Updating product:', editingProductId);
        const productData = {
          name: productName,
          price: parseFloat(price),
          rating: parseFloat(rating),
          delivery_days: parseInt(deliveryDays),
          description: description || ''
        };
        
        console.log('Update data being sent:', productData);
        const updateResponse = await apiService.updateProduct(editingProductId, productData, image);
        console.log('Update response:', updateResponse);
        setSubmitStatus({ success: true, message: 'Product updated successfully!' });
        setTimeout(() => {
          handleCancelEdit();
          loadSellerProducts();
        }, 500);
      } else {
        // Create new product
        console.log('Creating new product for seller:', selectedSeller);
        const productData = {
          name: productName,
          price: parseFloat(price),
          rating: parseFloat(rating),
          delivery_days: parseInt(deliveryDays),
          category_name: categoryName.trim(),
          supplier_name: selectedSeller || supplierName.trim(),
          description: description || ''
        };
        
        console.log('Product data being sent:', productData);
        console.log('Image file:', image);
        const createResponse = await apiService.uploadProduct(productData, image);
        console.log('Create response:', createResponse);
        setSubmitStatus({ success: true, message: 'Product successfully uploaded to system!' });
        
        // Reset form
        setTimeout(() => {
          setProductName('');
          setDescription('');
          setPrice('');
          setRating('');
          setDeliveryDays('3');
          setCategoryName('');
          setImage(null);
          setPreview(null);
          loadSellerProducts();
        }, 500);
      }
    } catch (error) {
      console.error('=== FULL ERROR OBJECT ===');
      console.error('Error:', error);
      console.error('Response data:', error.response?.data);
      console.error('Response status:', error.response?.status);
      console.error('Message:', error.message);
      console.error('========================');
      
      // Build detailed error message
      let errorMessage = 'Failed to save product. ';
      if (error.response?.status === 400) {
        errorMessage += 'Missing or invalid fields: ' + (error.response?.data?.error || 'Check all required fields');
      } else if (error.response?.status === 404) {
        errorMessage += 'Backend endpoint not found. Make sure backend server is running on port 5000.';
      } else if (error.response?.status === 500) {
        errorMessage += 'Server error: ' + (error.response?.data?.error || 'Server issue - check backend logs');
      } else if (error.response?.data?.error) {
        errorMessage += error.response.data.error;
      } else if (error.message) {
        errorMessage += error.message;
      } else {
        errorMessage += 'Unknown error - check browser console for details';
      }
      
      setSubmitStatus({ success: false, message: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header />
      <div className="container animate-fade-in" style={{ paddingBottom: '64px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          <div style={{ background: 'rgba(88, 166, 255, 0.1)', padding: '12px', borderRadius: '12px' }}>
            <PackagePlus color="var(--accent-color)" size={32} />
          </div>
          <div>
            <h1>Supplier Dashboard</h1>
            <p>Manage your products and inventory</p>
          </div>
        </div>

        <div className="grid grid-cols-2" style={{ gap: '24px' }}>
          {/* Left Panel: Seller and Products */}
          <div className="glass-panel" style={{ padding: '32px', height: 'fit-content' }}>
            <h2 style={{ marginBottom: '24px' }}>
              <ShoppingBag size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Your Store
            </h2>

            {/* Seller Selector */}
            <div style={{ marginBottom: '32px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>
                Your Store Name:
              </label>
              <input 
                type="text"
                list="sellers-list"
                value={selectedSeller} 
                onChange={(e) => setSelectedSeller(e.target.value)}
                className="input"
                placeholder="Type or select a seller..."
                style={{ padding: '12px', fontSize: '1rem' }}
              />
              <datalist id="sellers-list">
                {Array.isArray(suppliers) && suppliers.map(supp => (
                  <option key={supp.id} value={supp.name} />
                ))}
              </datalist>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                Type your store name or select from suggestions
              </p>
            </div>

            {/* Products List */}
            {selectedSeller && (
              <div>
                <h3 style={{ marginBottom: '16px', color: 'var(--text-primary)' }}>
                  Products from {selectedSeller}
                </h3>
                
                {loadingProducts ? (
                  <div style={{ textAlign: 'center', padding: '24px' }}>
                    <p style={{ color: 'var(--text-secondary)' }}>Loading products...</p>
                  </div>
                ) : sellerProducts.length === 0 ? (
                  <div style={{ 
                    background: 'rgba(0,0,0,0.03)', 
                    borderRadius: '8px', 
                    padding: '24px', 
                    textAlign: 'center',
                    border: '1px solid var(--panel-border)'
                  }}>
                    <ShoppingBag size={32} color="var(--text-secondary)" style={{ marginBottom: '8px' }} />
                    <p style={{ color: 'var(--text-secondary)' }}>No products yet. Add one using the form on the right!</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '600px', overflowY: 'auto' }}>
                    {sellerProducts.map(product => (
                      <div 
                        key={product.id} 
                        style={{
                          background: 'rgba(0,0,0,0.02)',
                          border: '1px solid var(--panel-border)',
                          borderRadius: '8px',
                          padding: '12px',
                          display: 'flex',
                          gap: '12px',
                          alignItems: 'flex-start'
                        }}
                      >
                        {/* Product Image */}
                        <div style={{
                          width: '60px',
                          height: '60px',
                          borderRadius: '4px',
                          background: 'rgba(0,0,0,0.05)',
                          overflow: 'hidden',
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none'; }} />
                          ) : (
                            <ShoppingBag size={24} color="var(--text-secondary)" />
                          )}
                        </div>

                        {/* Product Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {product.name}
                          </h4>
                          <div style={{ display: 'flex', gap: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                            <span>${product.price.toFixed(2)}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                              <Star size={12} fill="var(--accent-color)" color="var(--accent-color)" />
                              {product.rating}
                            </span>
                            <span>{product.deliveryDays} days</span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                          <button
                            type="button"
                            onClick={() => handleEditProduct(product)}
                            title="Edit"
                            style={{
                              background: 'rgba(88, 166, 255, 0.2)',
                              border: 'none',
                              borderRadius: '4px',
                              padding: '6px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--accent-color)',
                              transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => e.target.style.background = 'rgba(88, 166, 255, 0.3)'}
                            onMouseOut={(e) => e.target.style.background = 'rgba(88, 166, 255, 0.2)'}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            title="Delete"
                            style={{
                              background: 'rgba(248, 81, 73, 0.2)',
                              border: 'none',
                              borderRadius: '4px',
                              padding: '6px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--danger-color)',
                              transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => e.target.style.background = 'rgba(248, 81, 73, 0.3)'}
                            onMouseOut={(e) => e.target.style.background = 'rgba(248, 81, 73, 0.2)'}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {deleteStatus && (
                  <div style={{ marginTop: '12px', padding: '12px', borderRadius: '8px', display: 'flex', gap: '8px', alignItems: 'center', background: deleteStatus.success ? 'rgba(63, 185, 80, 0.1)' : 'rgba(248, 81, 73, 0.1)', border: `1px solid ${deleteStatus.success ? 'rgba(63, 185, 80, 0.3)' : 'rgba(248, 81, 73, 0.3)'}` }}>
                    {deleteStatus.success ? <CheckCircle color="var(--success-color)" size={16} /> : <AlertCircle color="var(--danger-color)" size={16} />}
                    <span style={{ color: deleteStatus.success ? 'var(--success-color)' : 'var(--danger-color)', fontSize: '0.9rem' }}>{deleteStatus.message}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Panel: Product Registration Form */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h2>
              <PackagePlus size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }}/>
              {editingProductId ? 'Edit Product' : 'Register New Product'}
            </h2>
            <form onSubmit={handleSubmit}>
              
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Product Name *</label>
                <input 
                  type="text" 
                  className="input" 
                  placeholder="e.g. iPhone 15 Pro"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  required
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Description</label>
                <textarea 
                  className="input" 
                  placeholder="Product description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ minHeight: '80px', resize: 'vertical' }}
                />
              </div>

              <div className="grid grid-cols-2" style={{ gap: '16px', marginBottom: '24px' }}>
                <div>
                  <label htmlFor="category" style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Category *</label>
                  <input 
                    id="category"
                    type="text"
                    className="input"
                    placeholder="e.g. Electronics, Clothing, Books"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Seller *</label>
                  {selectedSeller ? (
                    <div style={{ 
                      background: 'rgba(88, 166, 255, 0.1)', 
                      border: '1px solid rgba(88, 166, 255, 0.3)',
                      borderRadius: '4px', 
                      padding: '12px', 
                      fontWeight: 'bold',
                      color: 'var(--accent-color)',
                      fontSize: '1rem'
                    }}>
                      {selectedSeller}
                    </div>
                  ) : (
                    <div style={{ 
                      background: 'rgba(248, 81, 73, 0.1)', 
                      border: '1px solid rgba(248, 81, 73, 0.3)',
                      borderRadius: '4px', 
                      padding: '12px', 
                      color: 'var(--danger-color)',
                      fontSize: '0.9rem'
                    }}>
                      ⚠️ Type your store name in the left panel
                    </div>
                  )}
                </div>
              </div>
              
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Product Image</label>
                {!preview ? (
                  <div className="upload-area" onClick={() => fileInputRef.current.click()} style={{ padding: '24px' }}>
                    <UploadCloud size={32} className="upload-icon" />
                    <h4>Upload Product Image</h4>
                  </div>
                ) : (
                  <div style={{ position: 'relative' }}>
                    <img src={preview} alt="Preview" style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px' }} />
                    <button 
                      type="button" 
                      onClick={() => { setPreview(null); setImage(null); }}
                      style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}
                    >
                      Remove
                    </button>
                  </div>
                )}
                <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept="image/*" onChange={handleImageChange} />
              </div>

              <div className="grid grid-cols-2" style={{ gap: '16px', marginBottom: '32px' }}>
                <div>
                  <label htmlFor="price" style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Price ($) *</label>
                  <div style={{ position: 'relative' }}>
                    <DollarSign size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
                    <input 
                      id="price" 
                      type="number" 
                      step="0.01"
                      className="input" 
                      style={{ paddingLeft: '40px' }} 
                      placeholder="e.g. 999.99"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="rating" style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Rating (1-5) *</label>
                  <div style={{ position: 'relative' }}>
                    <Star size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
                    <input 
                      id="rating" 
                      type="number" 
                      step="0.1" 
                      min="1" 
                      max="5"
                      className="input" 
                      style={{ paddingLeft: '40px' }} 
                      placeholder="e.g. 4.5"
                      value={rating}
                      onChange={(e) => setRating(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label htmlFor="delivery" style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Expected Delivery Days *</label>
                <div style={{ position: 'relative' }}>
                  <Truck size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
                  <input 
                    id="delivery" 
                    type="number" 
                    min="1" 
                    max="30"
                    className="input" 
                    style={{ paddingLeft: '40px' }} 
                    placeholder="e.g. 3"
                    value={deliveryDays}
                    onChange={(e) => setDeliveryDays(e.target.value)}
                    required
                  />
                </div>
              </div>

              {submitStatus && (
                <div style={{ marginBottom: '24px', padding: '16px', borderRadius: '8px', display: 'flex', gap: '8px', alignItems: 'center', background: submitStatus.success ? 'rgba(63, 185, 80, 0.1)' : 'rgba(248, 81, 73, 0.1)', border: `1px solid ${submitStatus.success ? 'rgba(63, 185, 80, 0.3)' : 'rgba(248, 81, 73, 0.3)'}` }}>
                  {submitStatus.success ? <CheckCircle color="var(--success-color)" size={20} /> : <AlertCircle color="var(--danger-color)" size={20} />}
                  <span style={{ color: submitStatus.success ? 'var(--success-color)' : 'var(--danger-color)' }}>{submitStatus.message}</span>
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submitting}>
                  {submitting ? (editingProductId ? 'Updating...' : 'Registering...') : (editingProductId ? 'Update Product' : 'Register Product')}
                </button>
                {editingProductId && (
                  <button type="button" className="btn" style={{ flex: 1, background: 'rgba(0,0,0,0.05)', border: '1px solid var(--panel-border)' }} onClick={handleCancelEdit}>
                    Cancel
                  </button>
                )}
                <button type="button" className="btn" style={{ background: 'rgba(255,193,7,0.1)', border: '1px solid rgba(255,193,7,0.3)', color: '#856404' }} onClick={testAPIConnection}>
                  Test API
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default SupplierDashboard;
