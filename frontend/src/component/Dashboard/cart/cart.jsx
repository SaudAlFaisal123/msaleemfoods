import React, { useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import API from '../../../api/axios';
import { updateQuantity, removeFromCart, clearCart } from './cartslice';
import NotificationBell from '../../Notifications/NotificationBell';
import '../home/home.css';
import './cart.css';

function Cart() {
  const history = useHistory();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

  const currentUser = JSON.parse(localStorage.getItem('msf_user') || 'null');

  const [paymentMethod, setPaymentMethod] = useState('Cash at Counter'); // 'Cash at Counter' | 'Bank Payment'
  const [walletNumber, setWalletNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [generatedReceipt, setGeneratedReceipt] = useState(null);

  useEffect(() => {
    if (!currentUser || (currentUser.role !== 'student' && currentUser.role !== 'admin')) {
      history.push('/login');
    }
  }, [history]);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.effectivePrice || item.price) * item.quantity,
    0
  );

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');

    if (cartItems.length === 0) {
      setError('Your cart is empty. Add items from the canteen menu first.');
      return;
    }

    setSubmitting(true);
    const isBank = paymentMethod === 'Bank Payment';

    try {
      const payload = {
        studentId: currentUser?._id || currentUser?.id,
        studentName: currentUser?.name,
        enrollment: currentUser?.enrollment || currentUser?.username || 'STAFF',
        items: cartItems.map((item) => ({
          foodId: item._id,
          name: item.name,
          quantity: item.quantity,
          price: item.effectivePrice || item.price,
        })),
        totalAmount: subtotal,
        paymentMethod,
        paymentStatus: 'Unpaid',
        walletNumber: isBank ? walletNumber.trim() : '',
        transactionId: isBank ? transactionId.trim() : '',
      };

      const res = await API.post('/orders', payload);
      setGeneratedReceipt(
        res.data.order || {
          ...payload,
          receiptId: `MSF-${Date.now().toString().slice(-6)}`,
          createdAt: new Date().toISOString(),
        }
      );
      setWalletNumber('');
      setTransactionId('');
      dispatch(clearCart());
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate receipt.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const isCashAtCounter = generatedReceipt?.paymentMethod === 'Cash at Counter';
  const isReceiptPaid =
    generatedReceipt?.paymentStatus === 'Paid' || generatedReceipt?.paymentStatus === 'Paid Online';
  const bellRole = currentUser?.role === 'admin' ? 'admin' : 'student';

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
          <NotificationBell role={bellRole} />
          <Link to="/home" className="nav-btn">
            Menu & Sale
          </Link>
          <Link to="/profile" className="nav-btn">
            My Profile
          </Link>
          <Link to="/cart" className="nav-btn cart-btn">
            Cart ({totalCount})
          </Link>
        </div>
      </nav>

      {generatedReceipt ? (
        <div className="cart-container" style={{ gridTemplateColumns: '1fr', maxWidth: '620px' }}>
          <div className="receipt-card">
            {isReceiptPaid && <div className="receipt-watermark paid">PAID</div>}
            {!isReceiptPaid && isCashAtCounter && (
              <div className="receipt-watermark unpaid">UNPAID</div>
            )}

            <div className="receipt-header">
              <span className="sale-tag">M. SALEEM FOOD CANTEEN</span>
              <h3>OFFICIAL ORDER RECEIPT</h3>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#555' }}>
                Receipt ID: <strong>{generatedReceipt.receiptId}</strong>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#777' }}>
                {new Date(generatedReceipt.createdAt || Date.now()).toLocaleString()}
              </div>
            </div>

            <div className="receipt-student-box">
              <div>
                <strong>Student Name:</strong> {generatedReceipt.studentName || currentUser?.name}
              </div>
              <div>
                <strong>Enrollment No:</strong>{' '}
                {generatedReceipt.enrollment || currentUser?.enrollment}
              </div>
              <div>
                <strong>Payment Method:</strong> {generatedReceipt.paymentMethod}
              </div>
              <div>
                <strong>Payment Status:</strong>{' '}
                <strong style={{ color: isReceiptPaid ? '#138a36' : '#d10a11' }}>
                  {isReceiptPaid ? 'PAID' : 'UNPAID (Pending Counter Verification)'}
                </strong>
              </div>
              {generatedReceipt.transactionId && (
                <div>
                  <strong>Transaction / Ref ID:</strong> {generatedReceipt.transactionId}
                </div>
              )}
            </div>

            <div style={{ marginBottom: '14px' }}>
              <strong style={{ color: 'var(--msf-red)' }}>Ordered Items:</strong>
              {generatedReceipt.items?.map((item, idx) => (
                <div key={idx} className="receipt-item">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <strong>Rs. {item.price * item.quantity}</strong>
                </div>
              ))}
            </div>

            <div className="summary-total">
              <span>Total Amount</span>
              <span>Rs. {generatedReceipt.totalAmount}</span>
            </div>

            <div className="auth-error" style={{ margin: '16px 0 0' }}>
              <strong>GO TO COUNTER TO VERIFY & COLLECT:</strong> Your receipt (#
              {generatedReceipt.receiptId}) has been sent to the counter staff as{' '}
              <strong>UNPAID</strong>. Please go to the M. Saleem Food counter and talk to the
              admin to verify your bank transfer or pay <strong>Rs. {generatedReceipt.totalAmount}</strong> in cash.
            </div>

            <div
              className="no-print"
              style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}
            >
              <button
                type="button"
                className="btn-primary-red"
                style={{ flex: 1 }}
                onClick={() => window.print()}
              >
                Print / Save Receipt
              </button>
              <Link
                to="/home"
                className="nav-btn cart-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flex: 1,
                }}
              >
                Order More Food
              </Link>
              <Link
                to="/profile"
                className="nav-btn"
                style={{
                  background: 'rgba(209, 10, 17, 0.1)',
                  color: 'var(--msf-red)',
                  borderColor: 'var(--msf-red)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                My Receipts
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="cart-container">
          <div className="glass-box">
            <h3 className="section-heading">Your Canteen Cart</h3>

            {cartItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '28px 10px' }}>
                <p style={{ fontWeight: 700, color: 'var(--msf-muted)' }}>
                  Your cart is currently empty.
                </p>
                <Link
                  to="/home"
                  className="btn-primary-red"
                  style={{ display: 'inline-block', width: 'auto', textDecoration: 'none' }}
                >
                  Browse Menu & Sale Items
                </Link>
              </div>
            ) : (
              cartItems.map((item) => {
                const unitPrice = item.effectivePrice || item.price;
                return (
                  <div key={item._id} className="cart-item-row">
                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      <div className="cart-item-meta">
                        Rs. {unitPrice} each • Subtotal:{' '}
                        <strong>Rs. {unitPrice * item.quantity}</strong>
                      </div>
                    </div>

                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() =>
                          item.quantity > 1
                            ? dispatch(updateQuantity({ id: item._id, quantity: item.quantity - 1 }))
                            : dispatch(removeFromCart(item._id))
                        }
                      >
                        -
                      </button>
                      <span className="qty-count">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() =>
                          dispatch(updateQuantity({ id: item._id, quantity: item.quantity + 1 }))
                        }
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="btn-remove-item"
                        onClick={() => dispatch(removeFromCart(item._id))}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="glass-box">
            <h3 className="section-heading">Receipt & Payment</h3>

            <div className="receipt-student-box">
              <div>
                <strong>Student:</strong> {currentUser?.name}
              </div>
              <div>
                <strong>Enrollment:</strong> {currentUser?.enrollment}
              </div>
            </div>

            {error && (
              <div className="auth-error" style={{ margin: '0 0 14px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleCheckout}>
              <div className="payment-tabs" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <button
                  type="button"
                  className={`pay-tab ${paymentMethod === 'Cash at Counter' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('Cash at Counter')}
                >
                  Cash at Counter
                </button>
                <button
                  type="button"
                  className={`pay-tab ${paymentMethod === 'Bank Payment' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('Bank Payment')}
                >
                  Bank Payment
                </button>
              </div>

              {paymentMethod === 'Cash at Counter' ? (
                <div className="wallet-box">
                  <p>
                    Generates a receipt sent directly to the counter admin as{' '}
                    <strong>UNPAID</strong>. Go to the counter and pay cash to complete your order.
                  </p>
                </div>
              ) : (
                <div className="bank-qr-card">
                  <strong style={{ color: 'var(--msf-red)', fontSize: '0.98rem' }}>
                    Bank Payment — Scan QR & Verify at Counter
                  </strong>
                  <img
                    src="/images/payment/bank_payment.png"
                    alt="Faysal Bank Raast TapSys QR Code"
                    className="bank-qr-img"
                    onError={(e) => {
                      if (!e.currentTarget.dataset.triedFallback) {
                        e.currentTarget.dataset.triedFallback = '1';
                        e.currentTarget.src = '/images/payment/bank_payment';
                      }
                    }}
                  />
                  <div className="bank-meta-list">
                    <div>
                      <strong>Account Title:</strong> BAHIRA UNIVERSITY
                    </div>
                    <div>
                      <strong>Bank / Network:</strong> Faysal Bank • Raast • TapSys
                    </div>
                    <div>
                      <strong>IBAN:</strong> PK08FAYS3043301000008562
                    </div>
                    <div>
                      <strong>Till ID:</strong> 920179342
                    </div>
                    <div>
                      <strong>Amount to Pay:</strong> Rs. {subtotal}
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="Sender Account / Mobile No. (optional)"
                    value={walletNumber}
                    onChange={(e) => setWalletNumber(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Transaction / Stan ID (optional)"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                  />
                  <p style={{ fontSize: '0.8rem', color: 'var(--msf-muted)', margin: '4px 0 0' }}>
                    After generating your receipt, visit the counter so the admin can confirm the
                    transfer in their bank and mark your receipt as <strong>PAID</strong>.
                  </p>
                </div>
              )}

              <div className="summary-line">
                <span>Total Items</span>
                <span>{totalCount}</span>
              </div>
              <div className="summary-total">
                <span>Grand Total</span>
                <span>Rs. {subtotal}</span>
              </div>

              <button
                type="submit"
                className="btn-primary-red"
                style={{ marginTop: '16px' }}
                disabled={submitting}
              >
                {submitting ? 'Generating Receipt...' : 'Generate Receipt'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;