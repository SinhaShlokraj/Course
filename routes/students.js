const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const bcrypt = require('bcryptjs');

// Register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const student = new Student({ name, email, password: hashedPassword });
    await student.save();
    req.session.studentId = student._id;
    res.json({ message: 'Registered successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const student = await Student.findOne({ email });
  if (student && await bcrypt.compare(password, student.password)) {
    req.session.studentId = student._id;
    res.json({ 
      message: 'Logged in',
      user: { name: student.name, email: student.email }
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Get profile
router.get('/profile', async (req, res) => {
  if (!req.session.studentId) return res.status(401).json({ error: 'Not logged in' });
  const student = await Student.findById(req.session.studentId).populate('enrolledCourses');
  res.json(student);
});

module.exports = router;