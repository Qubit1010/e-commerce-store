import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './Home.css';

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data.slice(0, 6)); // Show only 6 products on home
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products:', error);
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="hero-section">
          <h1>Welcome to ShopSphere PK</h1>
          <p>Your one-stop destination for quality products</p>
          <Link to="/products" className="btn btn-primary">
            Shop Now
          </Link>
        </div>

        <div className="featured-products">
          <h2>Featured Products</h2>
          {loading ? (
            <p>Loading products...</p>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <Link
                  key={product.product_id}
                  to={`/products/${product.product_id}`}
                  className="product-card"
                >
                  <div className="product-image">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} />
                    ) : (
                      <span>No Image</span>
                    )}
                  </div>
                  <div className="product-info">
                    <div className="product-name">{product.name}</div>
                    <div className="product-price">Rs. {product.price.toLocaleString()}</div>
                    <div className="product-stock">
                      {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
