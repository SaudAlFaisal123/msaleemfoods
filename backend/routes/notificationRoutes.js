const express = require('express');
const Notification = require('../models/Notification');

const router = express.Router();

// GET /api/notifications/:role ('student' or 'admin')
router.get('/:role', async (req, res) => {
  try {
    const notifications = await Notification.find({ recipientRole: req.params.role })
      .sort({ createdAt: -1 })
      .limit(25);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/notifications/:role/read-all
router.put('/:role/read-all', async (req, res) => {
  try {
    await Notification.updateMany(
      { recipientRole: req.params.role, isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/notifications/:id
router.delete('/:id', async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notification removed.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;