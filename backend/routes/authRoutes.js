const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'msaleem_canteen_secret_2026';

// POST /api/auth/student/register
router.post('/student/register', async (req, res) => {
  try {
    const { name, enrollment, password, securityQuestion, securityAnswer } = req.body;

    if (!name || !enrollment || !password || !securityQuestion || !securityAnswer) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const cleanEnrollment = enrollment.trim();
    if (!/^\d{2}-\d{6}-\d{3}$/.test(cleanEnrollment)) {
      return res
        .status(400)
        .json({ message: 'Enrollment must match XX-XXXXXX-XXX format.' });
    }

    const existing = await User.findOne({ enrollment: cleanEnrollment });
    if (existing) {
      return res.status(409).json({ message: 'Enrollment number is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const hashedAnswer = await bcrypt.hash(securityAnswer.trim().toLowerCase(), 10);

    const student = await User.create({
      name: name.trim(),
      enrollment: cleanEnrollment,
      password: hashedPassword,
      role: 'student',
      securityQuestion,
      securityAnswer: hashedAnswer,
    });

    res.status(201).json({
      message: 'Student registered successfully.',
      user: {
        _id: student._id,
        name: student.name,
        enrollment: student.enrollment,
        role: student.role,
        securityQuestion: student.securityQuestion,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error during registration.' });
  }
});

// POST /api/auth/student/login
router.post('/student/login', async (req, res) => {
  try {
    const { enrollment, password } = req.body;
    const student = await User.findOne({ enrollment: (enrollment || '').trim() });

    if (!student) {
      return res.status(401).json({ message: 'Invalid enrollment number or password.' });
    }

    const isMatch = await bcrypt.compare(password || '', student.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid enrollment number or password.' });
    }

    const token = jwt.sign({ id: student._id, role: 'student' }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        _id: student._id,
        name: student.name,
        enrollment: student.enrollment,
        role: 'student',
        securityQuestion: student.securityQuestion,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed.' });
  }
});

// POST /api/auth/student/forgot-password/question
router.post('/student/forgot-password/question', async (req, res) => {
  try {
    const { enrollment } = req.body;
    const student = await User.findOne({ enrollment: (enrollment || '').trim() });
    if (!student) {
      return res.status(404).json({ message: 'No student found with this enrollment number.' });
    }
    res.json({ securityQuestion: student.securityQuestion });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Error fetching security question.' });
  }
});

// POST /api/auth/student/forgot-password/reset
router.post('/student/forgot-password/reset', async (req, res) => {
  try {
    const { enrollment, securityAnswer, newPassword } = req.body;
    const student = await User.findOne({ enrollment: (enrollment || '').trim() });
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const answerOk = await bcrypt.compare(
      (securityAnswer || '').trim().toLowerCase(),
      student.securityAnswer
    );
    if (!answerOk) {
      return res.status(400).json({ message: 'Incorrect security answer.' });
    }

    student.password = await bcrypt.hash(newPassword, 10);
    await student.save();

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Could not reset password.' });
  }
});

// POST /api/auth/admin/login
router.post('/admin/login', async (req, res) => {
  const { username, password } = req.body;
  const validUser = (username || '').trim() === 'admin';
  const validPass = password === 'adminadmin' || password === 'admin1234';

  if (!validUser || !validPass) {
    return res.status(401).json({ message: 'Invalid Staff/Admin username or password.' });
  }

  const token = jwt.sign({ username: 'admin', role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
  res.json({
    token,
    user: {
      name: 'M. Saleem Food Staff',
      username: 'admin',
      role: 'admin',
    },
  });
});

module.exports = router;