import express from 'express';
import { allQuery, getQuery } from '../db.js';
import { completeOnboarding } from '../models/User.js';
import db from '../db.js';

const router = express.Router();

// GET all grades
router.get('/grades', async (req, res) => {
  try {
    const grades = await new Promise((resolve, reject) => {
      db.all('SELECT * FROM grades ORDER BY id', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    res.json(grades);
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({ error: 'Failed to fetch grades' });
  }
});

// GET all programs
router.get('/programs', async (req, res) => {
  try {
    const programs = await new Promise((resolve, reject) => {
      db.all('SELECT * FROM programs ORDER BY id', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    res.json(programs);
  } catch (error) {
    console.error('Get programs error:', error);
    res.status(500).json({ error: 'Failed to fetch programs' });
  }
});

// GET all courses
router.get('/courses', async (req, res) => {
  try {
    const courses = await new Promise((resolve, reject) => {
      db.all('SELECT * FROM courses ORDER BY category, name', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    
    // Group by category
    const grouped = {};
    courses.forEach(course => {
      if (!grouped[course.category]) {
        grouped[course.category] = [];
      }
      grouped[course.category].push(course);
    });
    
    res.json(grouped);
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

// POST complete onboarding
router.post('/complete', async (req, res) => {
  try {
    const { userId, gradeId, programId, courseIds } = req.body;

    // Validation
    if (!userId || !gradeId || !programId || !Array.isArray(courseIds)) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (courseIds.length === 0) {
      return res.status(400).json({ error: 'Select at least one course' });
    }

    // Save onboarding data
    await completeOnboarding(userId, gradeId, programId, courseIds);

    res.json({ message: 'Onboarding completed successfully' });
  } catch (error) {
    console.error('Complete onboarding error:', error);
    res.status(500).json({ error: `Failed to complete onboarding: ${error.message}` });
  }
});

export default router;
