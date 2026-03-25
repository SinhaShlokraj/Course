const express = require('express');
const router = express.Router();
const Enrollment = require('../models/Enrollment');
const Student = require('../models/Student');
const Course = require('../models/Course');

// Enroll
router.post('/', async (req, res) => {
  if (!req.session.studentId) return res.status(401).json({ error: 'Not logged in' });
  const { courseId } = req.body;
  const course = await Course.findById(courseId);
  if (!course || course.enrolled >= course.capacity) return res.status(400).json({ error: 'Cannot enroll' });
  const enrollment = new Enrollment({ student: req.session.studentId, course: courseId });
  await enrollment.save();
  course.enrolled += 1;
  await course.save();
  await Student.findByIdAndUpdate(req.session.studentId, { $push: { enrolledCourses: courseId } });
  res.json({ message: 'Enrolled' });
});

// Get enrollments
router.get('/', async (req, res) => {
  if (!req.session.studentId) return res.status(401).json({ error: 'Not logged in' });
  const enrollments = await Enrollment.find({ student: req.session.studentId }).populate('course');
  res.json(enrollments);
});

module.exports = router;