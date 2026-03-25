const express = require('express');
const router = express.Router();
const Course = require('../models/Course');

// Get all courses
router.get('/', async (req, res) => {
  const courses = await Course.find();
  res.json(courses);
});

// Seed courses (for demo purposes)
router.post('/seed', async (req, res) => {
  const sampleCourses = [
    {
      title: 'Introduction to Computer Science',
      description: 'Fundamental concepts of programming and computer science',
      instructor: 'Dr. John Smith',
      capacity: 30,
      enrolled: 0
    },
    {
      title: 'Web Development',
      description: 'Learn HTML, CSS, and JavaScript for building websites',
      instructor: 'Prof. Jane Doe',
      capacity: 25,
      enrolled: 0
    },
    {
      title: 'Database Management',
      description: 'Introduction to database design and SQL',
      instructor: 'Dr. Robert Johnson',
      capacity: 20,
      enrolled: 0
    },
    {
      title: 'Data Structures and Algorithms',
      description: 'Advanced programming concepts and problem solving',
      instructor: 'Prof. Emily Wilson',
      capacity: 25,
      enrolled: 0
    },
    {
      title: 'Machine Learning Basics',
      description: 'Introduction to machine learning concepts and algorithms',
      instructor: 'Dr. Michael Brown',
      capacity: 20,
      enrolled: 0
    },
    {
      title: 'Software Engineering',
      description: 'Software development practices, design patterns, and team collaboration',
      instructor: 'Prof. Sarah Johnson',
      capacity: 25,
      enrolled: 0
    },
    {
      title: 'Civil Engineering Fundamentals',
      description: 'Structural analysis, materials science, and infrastructure design',
      instructor: 'Dr. David Lee',
      capacity: 22,
      enrolled: 0
    },
    {
      title: 'Mechanical Engineering',
      description: 'Thermodynamics, mechanics, and machine design principles',
      instructor: 'Prof. Lisa Chen',
      capacity: 24,
      enrolled: 0
    },
    {
      title: 'Electrical Engineering',
      description: 'Circuit theory, electronics, and power systems',
      instructor: 'Dr. Robert Garcia',
      capacity: 23,
      enrolled: 0
    }
  ];
  
  try {
    await Course.deleteMany({});
    const courses = await Course.insertMany(sampleCourses);
    res.json({ message: 'Courses seeded successfully', courses });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add course (admin, but for now)
router.post('/', async (req, res) => {
  const course = new Course(req.body);
  await course.save();
  res.json(course);
});

module.exports = router;
