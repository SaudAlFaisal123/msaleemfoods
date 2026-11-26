const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    receiptId: { type: String, required: true, unique: true },
    studentId: { type: String, default: '' },
    studentName: { type: String, required: true },
    enrollment: { type: String, required: true },
    items: [
      {
        foodId: String,
        name: String,
        quantity: Number,
        price: Number,
      },
    ],
    totalAmount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['Cash at Counter', 'Bank Payment', 'Easypaisa', 'JazzCash'],
      default: 'Cash at Counter',
    },
    paymentStatus: { type: String, default: 'Unpaid' },
    walletNumber: { type: String, default: '' },
    transactionId: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);