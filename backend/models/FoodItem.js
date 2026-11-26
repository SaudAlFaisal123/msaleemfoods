const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    price: { type: Number, required: true },
    isOnSale: { type: Boolean, default: false },
    salePrice: { type: Number, default: null },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FoodItem', foodItemSchema);