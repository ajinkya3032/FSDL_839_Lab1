import React, { useState, useEffect } from 'react';
import { Search, Star, Truck, ShoppingBag } from 'lucide-react';
import { apiService } from '../services/api';
import Header from '../components/Header';

const CustomerDashboard = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);


  const searchProducts = async () => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }

    setSearchLoading(true);
    try {
      const res = await apiService.getProducts(null, null, 100, searchTerm.trim());
      setSearchResults(res.data.map((product) => ({
        ...product,
        price: Number(product.price ?? 0) || 0,
        deliveryDays: product.delivery_days || 3,  // Use delivery_days from database
        imageUrl: product.image_url ? `http://localhost:5000/${product.image_url}` : null  // Construct full image URL
      })));
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // Auto search on Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchProducts();
    }
  };

  return (
    <>
      <Header />
      <div className="container animate-fade-in" style={{ paddingBottom: '64px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          <div style={{ background: 'rgba(63, 185, 80, 0.1)', padding: '12px', borderRadius: '12px' }}>
            <ShoppingBag color="var(--success-color)" size={32} />
          </div>
          <div>
            <h1>Find Products</h1>
            <p>Search for products from suppliers across all categories</p>
          </div>
        </div>

        {/* Search Section */}
        <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
              <input
                type="text"
                className="input"
                placeholder="Search products by name, description, category, or seller..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                style={{ paddingLeft: '40px' }}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={searchProducts}
              disabled={searchLoading}
              style={{ minWidth: '120px' }}
            >
              {searchLoading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 ? (
          <div>
            <h2 style={{ marginBottom: '24px' }}>Found {searchResults.length} Products</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {searchResults.map((product) => (
                <div key={product.id} className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', height: '100%' }}>
                  {/* Product Image */}
                  <div style={{ background: 'rgba(0, 0, 0, 0.05)', borderRadius: '8px', height: '200px', marginBottom: '16px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none'; }} />
                    ) : (
                      <ShoppingBag size={48} color="var(--text-secondary)" />
                    )}
                  </div>

                  {/* Product Name */}
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>{product.name}</h3>

                  {/* Category */}
                  <p style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Category: {product.category}</p>

                  {/* Seller Name */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid var(--panel-border)' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.8rem', fontWeight: 'bold' }}>
                      {product.supplier ? product.supplier.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Seller</p>
                      <p style={{ margin: 0, fontWeight: 'bold' }}>{product.supplier_name || product.supplier}</p>
                    </div>
                  </div>

                  {/* Price */}
                  <div style={{ marginBottom: '12px' }}>
                    <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Price</p>
                    <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--success-color)' }}>${Number(product.price).toFixed(2)}</p>
                  </div>

                  {/* Rating and Delivery */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: 'auto' }}>
                    <div>
                      <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Rating</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Star size={16} fill="var(--accent-color)" color="var(--accent-color)" />
                        <span style={{ fontWeight: 'bold' }}>{product.rating || '4.5'}</span>
                      </div>
                    </div>

                    <div>
                      <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Delivery</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Truck size={16} color="var(--accent-color)" />
                        <span style={{ fontWeight: 'bold' }}>{product.deliveryDays} days</span>
                      </div>
                    </div>
                  </div>

                  {/* Add to Cart Button */}
                  <button className="btn btn-primary" style={{ marginTop: '16px', width: '100%' }}>
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : searchLoading ? (
          <div style={{ textAlign: 'center', padding: '64px 32px' }}>
            <ShoppingBag size={48} color="var(--text-secondary)" style={{ marginBottom: '16px' }} />
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Searching products...</p>
          </div>
        ) : searchTerm.trim() && !searchLoading ? (
          <div className="glass-panel" style={{ padding: '64px 32px', textAlign: 'center' }}>
            <Search size={48} color="var(--text-secondary)" style={{ marginBottom: '16px' }} />
            <h3>No Products Found</h3>
            <p style={{ color: 'var(--text-secondary)' }}>No products match "{searchTerm}". Try different keywords or check spelling.</p>
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '64px 32px', textAlign: 'center' }}>
            <Search size={48} color="var(--text-secondary)" style={{ marginBottom: '16px' }} />
            <h3>Search for Products</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Search by product name, description, category, or seller name to find what you're looking for</p>
          </div>
        )}

      </div>
    </>
  );
};

export default CustomerDashboard ;