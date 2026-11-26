const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    enrollment: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^\d{2}-\d{6}-\d{3}$/, 'Enrollment must follow XX-XXXXXX-XXX format'],
    },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    securityQuestion: { type: String, required: true },
    securityAnswer: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);