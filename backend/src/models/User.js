import { getQuery, runQuery } from '../db.js';

export const findUserByEmail = async (email) => {
  return getQuery('SELECT * FROM users WHERE email = ?', [email]);
};

export const findUserById = async (id) => {
  return getQuery('SELECT id, email, name, onboarding_completed, createdAt FROM users WHERE id = ?', [id]);
};

export const createUserSimple = (email, name, hashedPassword) => {
  return runQuery('INSERT INTO users (email, password, name, onboarding_completed) VALUES (?, ?, ?, 0)', [email, hashedPassword, name]);
};

export const completeOnboarding = async (userId, gradeId, programId, courseIds) => {
  // Update user to mark onboarding as complete
  await runQuery('UPDATE users SET onboarding_completed = 1 WHERE id = ?', [userId]);
  
  // Save user onboarding data (insert or replace if already exists)
  await runQuery(
    'INSERT OR REPLACE INTO user_onboarding (user_id, grade_id, program_id) VALUES (?, ?, ?)',
    [userId, gradeId, programId]
  );
  
  // Delete existing courses for this user
  await runQuery('DELETE FROM user_courses WHERE user_id = ?', [userId]);
  
  // Save selected courses
  for (const courseId of courseIds) {
    await runQuery(
      'INSERT INTO user_courses (user_id, course_id) VALUES (?, ?)',
      [userId, courseId]
    );
  }
};

export const getUserOnboarding = async (userId) => {
  return getQuery(
    `SELECT uo.*, g.name as grade, p.name as program
     FROM user_onboarding uo
     JOIN grades g ON uo.grade_id = g.id
     JOIN programs p ON uo.program_id = p.id
     WHERE uo.user_id = ?`,
    [userId]
  );
};

export const getUserCourses = async (userId) => {
  return new Promise((resolve, reject) => {
    const db = require('../db.js').default;
    db.all(
      `SELECT c.* FROM courses c
       JOIN user_courses uc ON c.id = uc.course_id
       WHERE uc.user_id = ?`,
      [userId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
};
