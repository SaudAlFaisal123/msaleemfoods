const express = require('express');
const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem');
const User = require('../models/User');
const Notification = require('../models/Notification');

const router = express.Router();

// POST /api/orders -> Generate UNPAID receipt & notify Admin for verification
router.post('/', async (req, res) => {
  try {
    const receiptId = `MSF-${Math.floor(100000 + Math.random() * 900000)}`;

    const order = await Order.create({
      ...req.body,
      receiptId,
      paymentStatus: 'Unpaid',
    });

    await Notification.create({
      recipientRole: 'admin',
      type: 'order_unpaid',
      title: `New Receipt (#${receiptId}) — Verify Payment`,
      message: `${order.studentName} (${order.enrollment}) generated a receipt for Rs. ${order.totalAmount} (${order.paymentMethod}). Status: UNPAID — verify at counter.`,
    });

    res.status(201).json({ receiptId, order });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Could not generate receipt.' });
  }
});

// GET /api/orders/student/:enrollment
router.get('/student/:enrollment', async (req, res) => {
  try {
    const orders = await Order.find({ enrollment: req.params.enrollment }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/admin/stats -> Includes all orders for Admin verification
router.get('/admin/stats', async (req, res) => {
  try {
    const [totalMenuItems, itemsOnSale, totalStudents, orders] = await Promise.all([
      FoodItem.countDocuments(),
      FoodItem.countDocuments({ isOnSale: true }),
      User.countDocuments({ role: 'student' }),
      Order.find().sort({ createdAt: -1 }),
    ]);

    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'Paid' || o.paymentStatus === 'Paid Online')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    res.json({
      totalMenuItems,
      itemsOnSale,
      totalStudents,
      totalOrders: orders.length,
      totalRevenue,
      recentOrders: orders,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/orders/:id -> Admin marks Paid / Unpaid or edits order
router.put('/:id', async (req, res) => {
  try {
    const updated = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/orders/:id -> Admin removes an order/receipt
router.delete('/:id', async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted.' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;