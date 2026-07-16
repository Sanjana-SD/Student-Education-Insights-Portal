const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.sqlite');

class Database {
  constructor() {
    this.db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err.message);
      } else {
        console.log('Connected to SQLite database:', DB_PATH);
      }
    });
    // Enable foreign keys
    this.db.run('PRAGMA foreign_keys = ON');
  }

  /**
   * Initialize all database tables and indexes
   */
  async init() {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        // Users table (admin account)
        this.db.run(`
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        // Students table (main data store)
        this.db.run(`
          CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT,
            college TEXT NOT NULL,
            state TEXT NOT NULL,
            branch TEXT NOT NULL,
            semester INTEGER,
            cgpa REAL,
            attendance_percentage REAL,
            assignments_completed INTEGER,
            projects_completed INTEGER,
            internship_status TEXT,
            placement_status TEXT,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        // Responses table (for form import tracking)
        this.db.run(`
          CREATE TABLE IF NOT EXISTS responses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER,
            form_response_id TEXT UNIQUE NOT NULL,
            response_data TEXT,
            imported_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
          )
        `);

        // Create indexes for common queries
        this.db.run('CREATE INDEX IF NOT EXISTS idx_students_email ON students(email)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_students_college ON students(college)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_students_state ON students(state)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_students_branch ON students(branch)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_responses_student ON responses(student_id)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)', (err) => {
          if (err) {
            reject(err);
          } else {
            console.log('Database initialized successfully');
            resolve();
          }
        });
      });
    });
  }

  /**
   * Run a query that returns multiple rows
   */
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  /**
   * Run a query that returns a single row
   */
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  /**
   * Run a query that modifies data (INSERT, UPDATE, DELETE)
   */
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  }

  /**
   * Begin transaction
   */
  async beginTransaction() {
    return this.run('BEGIN TRANSACTION');
  }

  /**
   * Commit transaction
   */
  async commitTransaction() {
    return this.run('COMMIT');
  }

  /**
   * Rollback transaction
   */
  async rollbackTransaction() {
    return this.run('ROLLBACK');
  }

  /**
   * Close database connection
   */
  close() {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) reject(err);
        else {
          console.log('Database connection closed');
          resolve();
        }
      });
    });
  }
}

module.exports = new Database();
