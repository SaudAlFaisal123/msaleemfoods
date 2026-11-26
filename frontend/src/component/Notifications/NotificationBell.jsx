import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import './NotificationBell.css';

function NotificationBell({ role }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  const fetchNotifications = async () => {
    try {
      const res = await API.get(`/notifications/${role}`);
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch {
      // ignore polling error
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 8000);
    return () => clearInterval(interval);
  }, [role]);

  const unreadCount = items.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    await API.put(`/notifications/${role}/read-all`);
    fetchNotifications();
  };

  const handleDelete = async (id) => {
    await API.delete(`/notifications/${id}`);
    setItems((prev) => prev.filter((n) => n._id !== id));
  };

  return (
    <div className="notif-wrapper">
      <button
        type="button"
        className="notif-bell-btn"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>Alerts</span>
        {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <strong>{role === 'admin' ? 'Staff Order Alerts' : 'Canteen Alerts'}</strong>
            {unreadCount > 0 && (
              <button type="button" className="notif-read-btn" onClick={handleMarkAllRead}>
                Mark all read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '16px 8px', color: '#666', fontSize: '0.85rem' }}>
              No notifications yet.
            </div>
          ) : (
            items.map((n) => (
              <div key={n._id} className={`notif-item ${!n.isRead ? 'unread' : ''}`}>
                <div className="notif-item-top">
                  <span className="notif-item-title">{n.title}</span>
                  <button
                    type="button"
                    className="notif-del-btn"
                    title="Dismiss"
                    onClick={() => handleDelete(n._id)}
                  >
                    ×
                  </button>
                </div>
                <div>{n.message}</div>
                <div className="notif-time">{new Date(n.createdAt).toLocaleString()}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;