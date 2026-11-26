const express = require('express');
const FoodItem = require('../models/FoodItem');
const Notification = require('../models/Notification');
const MENU_SEED_ITEMS = require('../seed/menuSeedData');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const foods = await FoodItem.find().sort({ createdAt: 1 });
    res.json(foods);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/seed', async (req, res) => {
  try {
    let inserted = 0;
    for (const item of MENU_SEED_ITEMS) {
      const exists = await FoodItem.findOne({ name: item.name, category: item.category });
      if (!exists) {
        await FoodItem.create(item);
        inserted += 1;
      }
    }
    const allFoods = await FoodItem.find().sort({ createdAt: 1 });
    res.status(201).json({
      message: `${inserted} new menu items added to database (${allFoods.length} total).`,
      foods: allFoods,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/foods -> Create dish & notify students
router.post('/', async (req, res) => {
  try {
    const item = await FoodItem.create(req.body);

    await Notification.create({
      recipientRole: 'student',
      type: item.isOnSale ? 'sale_on' : 'new_item',
      title: item.isOnSale ? 'New Dish on Sale!' : 'New Menu Item Added!',
      message: item.isOnSale
        ? `${item.name} (${item.category}) is now available on SALE for Rs. ${item.salePrice || item.price}!`
        : `${item.name} has been added to ${item.category} for Rs. ${item.price}.`,
    });

    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/foods/:id -> Update dish / toggle sale & notify students
router.put('/:id', async (req, res) => {
  try {
    const existing = await FoodItem.findById(req.params.id);
    const updated = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });

    if (existing && typeof req.body.isOnSale === 'boolean' && existing.isOnSale !== req.body.isOnSale) {
      await Notification.create({
        recipientRole: 'student',
        type: req.body.isOnSale ? 'sale_on' : 'sale_off',
        title: req.body.isOnSale ? 'Canteen Sale Started!' : 'Sale Ended',
        message: req.body.isOnSale
          ? `${updated.name} is now ON SALE at Rs. ${updated.salePrice || updated.price} (was Rs. ${updated.price})!`
          : `Sale on ${updated.name} has ended. Regular price is Rs. ${updated.price}.`,
      });
    }

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await FoodItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Food item deleted.' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;