import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import API from '../../api/axios';
import NotificationBell from '../Notifications/NotificationBell';
import './AdminDashboard.css';

const ADMIN_CATEGORIES = [
  'Burgers & Sandwiches',
  'Pizza & Fries',
  'Chaat & Snacks',
  'Zippi Fun Noodles',
  'Shakes & Juices',
];

const INITIAL_STATS = {
  totalMenuItems: 0,
  itemsOnSale: 0,
  totalStudents: 0,
  totalOrders: 0,
  totalRevenue: 0,
  recentOrders: [],
};

const toArray = (value, nestedKey) => {
  if (Array.isArray(value)) return value;
  if (nestedKey && Array.isArray(value?.[nestedKey])) return value[nestedKey];
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.foods)) return value.foods;
  if (Array.isArray(value?.orders)) return value.orders;
  if (Array.isArray(value?.recentOrders)) return value.recentOrders;
  return [];
};

function AdminDashboard() {
  const history = useHistory();
  const [activeSection, setActiveSection] = useState('menu'); // 'menu' | 'orders'
  const [stats, setStats] = useState(INITIAL_STATS);
  const [foods, setFoods] = useState([]);

  // Add item form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState(ADMIN_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [isOnSale, setIsOnSale] = useState(false);
  const [salePrice, setSalePrice] = useState('');
  const [message, setMessage] = useState('');
  const [seeding, setSeeding] = useState(false);

  // Edit order modal/inline state
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [editPaymentMethod, setEditPaymentMethod] = useState('Cash at Counter');
  const [editPaymentStatus, setEditPaymentStatus] = useState('Unpaid');

  const storedUserRaw = localStorage.getItem('msf_user');
  let user = null;
  try {
    user = storedUserRaw ? JSON.parse(storedUserRaw) : null;
  } catch {
    user = null;
  }

  const loadDashboard = useCallback(async () => {
    try {
      const [statsRes, foodsRes] = await Promise.allSettled([
        API.get('/orders/admin/stats'),
        API.get('/foods'),
      ]);

      if (statsRes.status === 'fulfilled') {
        const rawStats = statsRes.value?.data;
        if (rawStats && typeof rawStats === 'object' && !Array.isArray(rawStats)) {
          setStats({
            totalMenuItems: Number(rawStats.totalMenuItems ?? 0),
            itemsOnSale: Number(rawStats.itemsOnSale ?? 0),
            totalStudents: Number(rawStats.totalStudents ?? 0),
            totalOrders: Number(rawStats.totalOrders ?? 0),
            totalRevenue: Number(rawStats.totalRevenue ?? 0),
            recentOrders: toArray(rawStats.recentOrders),
          });
        } else {
          setStats(INITIAL_STATS);
        }
      }

      if (foodsRes.status === 'fulfilled') {
        setFoods(toArray(foodsRes.value?.data, 'foods'));
      }
    } catch (err) {
      console.error('Admin load error:', err);
    }
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      history.push('/login');
      return;
    }
    loadDashboard();
    const interval = setInterval(loadDashboard, 10000);
    return () => clearInterval(interval);
  }, [history, loadDashboard, user?.role]);

  const handleSeedMenu = async () => {
    setSeeding(true);
    setMessage('');
    try {
      const res = await API.post('/foods/seed');
      setMessage(res.data?.message || 'Official menu seeded.');
      await loadDashboard();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to seed menu items.');
    } finally {
      setSeeding(false);
    }
  };

  const handleAddFood = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await API.post('/foods', {
        name: name.trim(),
        category,
        description: description.trim(),
        price: Number(price),
        image: image.trim(),
        isOnSale,
        salePrice: isOnSale && salePrice ? Number(salePrice) : null,
      });
      setName('');
      setDescription('');
      setPrice('');
      setImage('');
      setIsOnSale(false);
      setSalePrice('');
      setMessage('Food item added & students notified!');
      loadDashboard();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error adding food item.');
    }
  };

  const handleToggleSale = async (item) => {
    const nextSale = !item.isOnSale;
    const computedSalePrice = nextSale
      ? item.salePrice || Math.max(1, Math.round(item.price * 0.85))
      : null;

    await API.put(`/foods/${item._id}`, {
      isOnSale: nextSale,
      salePrice: computedSalePrice,
    });
    setMessage(
      nextSale
        ? `${item.name} marked ON SALE & students notified!`
        : `Sale removed from ${item.name}.`
    );
    loadDashboard();
  };

  const handleDeleteFood = async (id) => {
    await API.delete(`/foods/${id}`);
    loadDashboard();
  };

  const handleTogglePaid = async (order) => {
    const isCurrentlyPaid =
      order.paymentStatus === 'Paid' || order.paymentStatus === 'Paid Online';
    const nextStatus = isCurrentlyPaid ? 'Unpaid' : 'Paid';
    await API.put(`/orders/${order._id}`, { paymentStatus: nextStatus });
    setMessage(`Receipt #${order.receiptId} marked as ${nextStatus.toUpperCase()}.`);
    loadDashboard();
  };

  const startEditOrder = (order) => {
    setEditingOrderId(order._id);
    setEditPaymentMethod(order.paymentMethod || 'Cash at Counter');
    setEditPaymentStatus(
      order.paymentStatus === 'Paid' || order.paymentStatus === 'Paid Online' ? 'Paid' : 'Unpaid'
    );
  };

  const saveEditOrder = async (orderId) => {
    await API.put(`/orders/${orderId}`, {
      paymentMethod: editPaymentMethod,
      paymentStatus: editPaymentStatus,
    });
    setEditingOrderId(null);
    setMessage('Order updated successfully.');
    loadDashboard();
  };

  const handleDeleteOrder = async (orderId) => {
    await API.delete(`/orders/${orderId}`);
    setMessage('Order removed.');
    loadDashboard();
  };

  const handleLogout = () => {
    localStorage.removeItem('msf_token');
    localStorage.removeItem('msf_user');
    history.push('/login');
  };

  const safeFoods = toArray(foods);
  const safeOrders = toArray(stats?.recentOrders);

  return (
    <div className="admin-page">
      <div className="admin-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link
            to="/admin"
            className="canteen-brand-link"
            onClick={() => setActiveSection('menu')}
          >
            <img
              src="/images/logo.jpg"
              alt="M. Saleem Food"
              className="nav-brand-logo"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <h2>M. Saleem Food</h2>
          </Link>
        </div>

        <div className="nav-actions">
          <NotificationBell role="admin" />
          <button
            type="button"
            className="nav-btn cart-btn"
            onClick={handleSeedMenu}
            disabled={seeding}
          >
            {seeding ? 'Seeding DB...' : 'Seed Official Menu to DB'}
          </button>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="admin-container">
        {message && (
          <div className="auth-success" style={{ margin: '0 0 20px' }}>
            {message}
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Menu Items</div>
            <div className="stat-value">{stats.totalMenuItems}</div>
          </div>
          <div className="stat-card sale-accent">
            <div className="stat-label">Items Currently on Sale</div>
            <div className="stat-value">{stats.itemsOnSale}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Registered Students</div>
            <div className="stat-value">{stats.totalStudents}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Orders / Receipts</div>
            <div className="stat-value">{stats.totalOrders}</div>
          </div>
          <div className="stat-card sale-accent">
            <div className="stat-label">Collected Revenue (Paid)</div>
            <div className="stat-value">Rs. {stats.totalRevenue}</div>
          </div>
        </div>

        {/* Two Dedicated Admin Sections */}
        <div className="admin-section-tabs">
          <button
            type="button"
            className={`admin-sec-btn ${activeSection === 'menu' ? 'active' : ''}`}
            onClick={() => setActiveSection('menu')}
          >
            1. Whole Menu & Sale Management ({safeFoods.length})
          </button>
          <button
            type="button"
            className={`admin-sec-btn ${activeSection === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveSection('orders')}
          >
            2. Student Orders & Receipts ({safeOrders.length})
          </button>
        </div>

        {/* SECTION 1: Whole Menu & Sale Management */}
        {activeSection === 'menu' && (
          <>
            <div className="panel-card">
              <div className="panel-title">Add New Menu Item</div>
              <form onSubmit={handleAddFood} className="form-grid">
                <div className="form-field">
                  <label>Dish Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Zinger Burger"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    {ADMIN_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Description</label>
                  <input
                    type="text"
                    placeholder="Short dish description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label>Regular Price (Rs.)</label>
                  <input
                    type="number"
                    placeholder="450"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Image URL or /images/... path</label>
                  <input
                    type="text"
                    placeholder="https://... or /images/foods/burger.jpg"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <div className="sale-checkbox-wrap">
                    <input
                      type="checkbox"
                      id="saleCheck"
                      checked={isOnSale}
                      onChange={(e) => setIsOnSale(e.target.checked)}
                    />
                    <label htmlFor="saleCheck" style={{ margin: 0 }}>
                      Put on Sale
                    </label>
                  </div>
                  {isOnSale && (
                    <input
                      type="number"
                      placeholder="Sale price (Rs.)"
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                    />
                  )}
                </div>

                <div className="form-field">
                  <button type="submit" className="btn-add-food">
                    + Add to Menu
                  </button>
                </div>
              </form>
            </div>

            <div className="panel-card">
              <div className="panel-title">Manage Menu & Sale Items ({safeFoods.length})</div>
              <div style={{ overflowX: 'auto' }}>
                <table className="food-table">
                  <thead>
                    <tr>
                      <th>Dish</th>
                      <th>Category</th>
                      <th>Description</th>
                      <th>Price</th>
                      <th>Sale Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {safeFoods.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <strong>{item.name}</strong>
                        </td>
                        <td>{item.category}</td>
                        <td style={{ maxWidth: '240px', fontSize: '0.84rem' }}>
                          {item.description || '—'}
                        </td>
                        <td>
                          Rs. {item.price}
                          {item.isOnSale && item.salePrice
                            ? ` → Sale: Rs. ${item.salePrice}`
                            : ''}
                        </td>
                        <td>
                          <span className={item.isOnSale ? 'badge-sale' : 'badge-regular'}>
                            {item.isOnSale ? 'ON SALE' : 'Regular'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-toggle-sale"
                            onClick={() => handleToggleSale(item)}
                          >
                            {item.isOnSale ? 'Remove Sale' : 'Mark On Sale'}
                          </button>
                          <button
                            type="button"
                            className="btn-delete-food"
                            onClick={() => handleDeleteFood(item._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* SECTION 2: Student Orders & Receipts */}
        {activeSection === 'orders' && (
          <div className="panel-card">
            <div className="panel-title">Student Orders & Receipts Management</div>
            {safeOrders.length === 0 ? (
              <p style={{ color: '#666' }}>No student orders placed yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="food-table">
                  <thead>
                    <tr>
                      <th>Receipt ID</th>
                      <th>Student & Enrollment</th>
                      <th>Ordered Items</th>
                      <th>Payment Method</th>
                      <th>Paid / Unpaid</th>
                      <th>Total</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {safeOrders.map((ord) => {
                      const isPaid =
                        ord.paymentStatus === 'Paid' ||
                        ord.paymentStatus === 'Paid Online';
                      const isEditing = editingOrderId === ord._id;
                      const orderItems = toArray(ord.items);

                      return (
                        <tr key={ord._id || ord.receiptId}>
                          <td>
                            <strong>{ord.receiptId}</strong>
                            <div style={{ fontSize: '0.75rem', color: '#666' }}>
                              {ord.createdAt
                                ? new Date(ord.createdAt).toLocaleString()
                                : '—'}
                            </div>
                          </td>
                          <td>
                            <strong>{ord.studentName}</strong>
                            <div style={{ fontSize: '0.82rem', color: '#555' }}>
                              {ord.enrollment}
                            </div>
                          </td>
                          <td style={{ maxWidth: '220px', fontSize: '0.84rem' }}>
                            {orderItems
                              .map((i) => `${i.name} (×${i.quantity})`)
                              .join(', ')}
                          </td>
                          <td>
                            {isEditing ? (
                              <select
                                value={editPaymentMethod}
                                onChange={(e) => setEditPaymentMethod(e.target.value)}
                              >
                                <option value="Cash at Counter">Cash at Counter</option>
                                <option value="Easypaisa">Easypaisa</option>
                                <option value="JazzCash">JazzCash</option>
                              </select>
                            ) : (
                              <>
                                <div>{ord.paymentMethod}</div>
                                {ord.transactionId && (
                                  <div style={{ fontSize: '0.75rem', color: '#555' }}>
                                    Ref: {ord.transactionId}
                                  </div>
                                )}
                              </>
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <select
                                value={editPaymentStatus}
                                onChange={(e) => setEditPaymentStatus(e.target.value)}
                              >
                                <option value="Paid">Paid</option>
                                <option value="Unpaid">Unpaid</option>
                              </select>
                            ) : (
                              <span className={isPaid ? 'badge-paid' : 'badge-unpaid'}>
                                {isPaid ? 'PAID' : 'UNPAID'}
                              </span>
                            )}
                          </td>
                          <td>
                            <strong>Rs. {ord.totalAmount}</strong>
                          </td>
                          <td>
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  className="btn-toggle-sale"
                                  onClick={() => saveEditOrder(ord._id)}
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  className="btn-delete-food"
                                  onClick={() => setEditingOrderId(null)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="btn-toggle-sale"
                                  onClick={() => handleTogglePaid(ord)}
                                >
                                  {isPaid ? 'Mark Unpaid' : 'Mark Paid'}
                                </button>
                                <button
                                  type="button"
                                  className="btn-toggle-sale"
                                  onClick={() => startEditOrder(ord)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn-delete-food"
                                  onClick={() => handleDeleteOrder(ord._id)}
                                >
                                  Remove
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
