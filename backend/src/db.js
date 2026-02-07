import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'data.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Initialize database schema
export const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      let tablesCreated = 0;
      const totalTables = 6;

      const onTableCreated = (err, tableName) => {
        if (err) {
          console.error(`Error creating ${tableName} table:`, err);
          reject(err);
        } else {
          console.log(`${tableName} table initialized`);
          tablesCreated++;
          if (tablesCreated === totalTables) {
            seedDefaultData();
            resolve();
          }
        }
      };

      // Users table with onboarding status
      db.run(
        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          name TEXT NOT NULL,
          onboarding_completed BOOLEAN DEFAULT 0,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        (err) => onTableCreated(err, 'Users')
      );

      // Grades table
      db.run(
        `CREATE TABLE IF NOT EXISTS grades (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL
        )`,
        (err) => onTableCreated(err, 'Grades')
      );

      // Programs table
      db.run(
        `CREATE TABLE IF NOT EXISTS programs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL
        )`,
        (err) => onTableCreated(err, 'Programs')
      );

      // Courses table
      db.run(
        `CREATE TABLE IF NOT EXISTS courses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL,
          category TEXT NOT NULL
        )`,
        (err) => onTableCreated(err, 'Courses')
      );

      // User onboarding data
      db.run(
        `CREATE TABLE IF NOT EXISTS user_onboarding (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER UNIQUE NOT NULL,
          grade_id INTEGER NOT NULL,
          program_id INTEGER NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id),
          FOREIGN KEY (grade_id) REFERENCES grades(id),
          FOREIGN KEY (program_id) REFERENCES programs(id)
        )`,
        (err) => onTableCreated(err, 'User onboarding')
      );

      // User courses junction table
      db.run(
        `CREATE TABLE IF NOT EXISTS user_courses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          course_id INTEGER NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id),
          FOREIGN KEY (course_id) REFERENCES courses(id),
          UNIQUE(user_id, course_id)
        )`,
        (err) => onTableCreated(err, 'User courses')
      );
    });
  });
};

// Seed default grades, programs, and courses
const seedDefaultData = () => {
  const grades = ['Årskurs 1', 'Årskurs 2', 'Årskurs 3'];
  const programs = ['Program A', 'Program B', 'Program C', 'Program D'];
  const courses = [
    { name: 'Matematik 1b', category: 'Matematik' },
    { name: 'Matematik 1c', category: 'Matematik' },
    { name: 'Fysik 1', category: 'Fysik' },
    { name: 'Kemi 1', category: 'Kemi' },
    { name: 'Engelska', category: 'Språk' },
    { name: 'Svenska', category: 'Språk' },
    { name: 'SO', category: 'Samhälle' },
    { name: 'Juridik', category: 'Juridik' }
  ];

  // Insert grades
  grades.forEach(grade => {
    db.run('INSERT OR IGNORE INTO grades (name) VALUES (?)', [grade]);
  });

  // Insert programs
  programs.forEach(program => {
    db.run('INSERT OR IGNORE INTO programs (name) VALUES (?)', [program]);
  });

  // Insert courses
  courses.forEach(course => {
    db.run('INSERT OR IGNORE INTO courses (name, category) VALUES (?, ?)', [course.name, course.category]);
  });
};

// Utility function to run queries with promises
export const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

// Utility function to get single row
export const getQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Utility function to get all rows
export const allQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

export default db;
