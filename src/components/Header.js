import React from 'react';
import { Link } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';

const Header = () => {
  return (
    <header>
      <div className="container header-content">
        <Link to="/" className="logo-area">
          <PackageSearch size={32} color="#58a6ff" />
          <h2>Inventory AI</h2>
        </Link>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Link to="/customer" className="badge badge-success" style={{ textDecoration: 'none' }}>Customer View</Link>
          <Link to="/supplier" className="badge" style={{ background: 'rgba(88, 166, 255, 0.15)', color: 'var(--accent-color)', border: '1px solid rgba(88, 166, 255, 0.3)', textDecoration: 'none' }}>Supplier View</Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
