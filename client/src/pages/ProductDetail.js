import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import api from '../services/api';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching product:', error);
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const addToCart = () => {
    if (!user || user.type !== 'customer') {
      navigate('/login');
      return;
    }

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.product_id === parseInt(id));

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        product_id: parseInt(id),
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        quantity: quantity
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    setMessage('Product added to cart!');
    setTimeout(() => setMessage(''), 3000);
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <p>Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page">
        <div className="container">
          <p>Product not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="product-detail">
          <div className="product-detail-image">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span>No Image Available</span>
            )}
          </div>
          <div className="product-detail-info">
            <h1>{product.name}</h1>
            <div className="product-detail-price">Rs. {product.price.toLocaleString()}</div>
            <div className="product-detail-description">
              {product.description || 'No description available.'}
            </div>
            <div className="product-stock" style={{ marginBottom: '20px' }}>
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </div>
            {product.stock > 0 && (
              <>
                <div className="quantity-selector">
                  <label>Quantity:</label>
                  <input
                    type="number"
                    min="1"
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                  />
                </div>
                <button className="btn btn-primary" onClick={addToCart}>
                  Add to Cart
                </button>
                {message && <div className="success-message">{message}</div>}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
