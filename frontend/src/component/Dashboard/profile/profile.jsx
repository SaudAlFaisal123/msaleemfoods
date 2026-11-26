import React, { useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useSelector } from 'react-redux';
import API from '../../../api/axios';
import NotificationBell from '../../Notifications/NotificationBell';
import '../home/home.css';
import '../cart/cart.css';

function Profile() {
  const history = useHistory();
  const cartItems = useSelector((state) => state.cart.items);
  const student = JSON.parse(localStorage.getItem('msf_user') || 'null');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student || student.role !== 'student') {
      history.push('/login');
      return;
    }

    const enrollmentParam = encodeURIComponent(student.enrollment || '');
    API.get(`/orders/student/${enrollmentParam}`)
      .then((res) => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [history]);

  const handleLogout = () => {
    localStorage.removeItem('msf_token');
    localStorage.removeItem('msf_user');
    history.push('/login');
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="cart-page">
      <nav className="canteen-nav">
        <Link to="/home" className="canteen-brand-link">
          <img
            src="/images/logo.jpg"
            alt="M. Saleem Food Logo"
            className="nav-brand-logo"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%23F6D400"/><text x="50" y="64" font-size="46" font-weight="900" font-family="Arial" text-anchor="middle" fill="%23D10A11">S</text></svg>';
            }}
          />
          <h2>M. Saleem Food</h2>
        </Link>

        <div className="nav-actions">
          <NotificationBell role="student" />
          <Link to="/home" className="nav-btn">
            Menu & Sale
          </Link>
          <Link to="/profile" className="nav-btn">
            My Profile
          </Link>
          <Link to="/cart" className="nav-btn cart-btn">
            Cart ({totalCount})
          </Link>
          <button type="button" className="nav-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="cart-container" style={{ gridTemplateColumns: '1fr', maxWidth: '860px' }}>
        <div className="glass-box">
          <h3 className="section-heading">Student Canteen Profile</h3>
          <div className="receipt-student-box" style={{ fontSize: '1rem', lineHeight: '1.7' }}>
            <div>
              <strong>Student Name:</strong> {student?.name}
            </div>
            <div>
              <strong>Enrollment Number:</strong> {student?.enrollment}
            </div>
            <div>
              <strong>Account Role:</strong> Campus Student
            </div>
            {student?.securityQuestion && (
              <div>
                <strong>Recovery Security Question:</strong> {student.securityQuestion}
              </div>
            )}
          </div>
        </div>

        <div className="glass-box">
          <h3 className="section-heading">My Receipts & Order History</h3>

          {loading ? (
            <p style={{ color: 'var(--msf-muted)', fontWeight: 600 }}>Loading your receipts...</p>
          ) : orders.length === 0 ? (
            <p style={{ color: 'var(--msf-muted)', fontWeight: 600 }}>
              No receipts generated yet. Go to{' '}
              <Link to="/home" style={{ color: 'var(--msf-red)', fontWeight: 800 }}>
                Menu & Sale
              </Link>{' '}
              to place an order.
            </p>
          ) : (
            orders.map((ord) => {
              const isPaid =
                ord.paymentStatus === 'Paid' || ord.paymentStatus === 'Paid Online';
              return (
                <div key={ord._id || ord.receiptId} className="cart-item-row">
                  <div className="cart-item-info">
                    <h4>
                      Receipt #{ord.receiptId} •{' '}
                      <span style={{ color: 'var(--msf-red)' }}>Rs. {ord.totalAmount}</span>
                    </h4>
                    <div className="cart-item-meta">
                      {ord.studentName} ({ord.enrollment}) • {ord.paymentMethod} (
                      <strong style={{ color: isPaid ? '#138a36' : '#d10a11' }}>
                        {isPaid ? 'PAID' : 'UNPAID — Pay at Counter'}
                      </strong>
                      ) • {new Date(ord.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="cart-item-meta">
                    {ord.items?.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;