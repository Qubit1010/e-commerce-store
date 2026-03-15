import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">My Orders</h1>
        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="orders-list">
            <p>You have no orders yet. <Link to="/products">Start shopping!</Link></p>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.order_id} className="order-card">
                <div className="order-header">
                  <span className="order-id">Order #{order.order_id}</span>
                  <span className={`order-status ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <div className="order-details">
                  <div>
                    <strong>Date:</strong> {new Date(order.order_date).toLocaleDateString()}
                  </div>
                  <div>
                    <strong>Payment Method:</strong> {order.payment_method || 'N/A'}
                  </div>
                  <div>
                    <strong>Payment Status:</strong> {order.payment_status || 'N/A'}
                  </div>
                </div>
                <div className="order-amount">
                  Total: Rs. {order.total_amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
