const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.join(__dirname, 'kudos.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        is_admin BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS kudos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_id INTEGER NOT NULL,
        recipient_id INTEGER NOT NULL,
        message TEXT NOT NULL,
        is_visible BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sender_id) REFERENCES users(id),
        FOREIGN KEY (recipient_id) REFERENCES users(id)
      )
    `);

    db.run(`CREATE INDEX IF NOT EXISTS idx_kudos_created ON kudos(created_at DESC)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_kudos_visible ON kudos(is_visible)`);

    seedTestData();
  });
}

function seedTestData() {
  const adminPasswordHash = bcrypt.hashSync('admin123', 10);
  const userPasswordHash = bcrypt.hashSync('user123', 10);

  db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
    if (row.count === 0) {
      const users = [
        { username: 'admin', password_hash: adminPasswordHash, is_admin: 1 },
        { username: 'alice', password_hash: userPasswordHash, is_admin: 0 },
        { username: 'bob', password_hash: userPasswordHash, is_admin: 0 },
        { username: 'charlie', password_hash: userPasswordHash, is_admin: 0 },
        { username: 'diana', password_hash: userPasswordHash, is_admin: 0 },
        { username: 'eve', password_hash: userPasswordHash, is_admin: 0 }
      ];

      const insertUser = db.prepare('INSERT INTO users (username, password_hash, is_admin) VALUES (?, ?, ?)');
      users.forEach(user => insertUser.run(user.username, user.password_hash, user.is_admin));
      insertUser.finalize();

      setTimeout(() => {
        db.all("SELECT id FROM users", (err, users) => {
          if (users && users.length >= 4) {
            const messages = [
              { sender: users[0].id, recipient: users[1].id, message: 'Great work on the Q4 report! Your analysis was spot-on.' },
              { sender: users[1].id, recipient: users[2].id, message: 'Thanks for helping me debug that issue yesterday. Saved me hours!' },
              { sender: users[2].id, recipient: users[3].id, message: 'Appreciate you covering for me while I was sick. You\'re a great team player!' },
              { sender: users[3].id, recipient: users[4].id, message: 'Your presentation in the meeting was excellent. Really clear and concise.' },
              { sender: users[4].id, recipient: users[0].id, message: 'Thanks for the mentorship this month. I\'ve learned so much!' },
              { sender: users[1].id, recipient: users[3].id, message: 'Awesome collaboration on the client project. We make a great team!' },
              { sender: users[2].id, recipient: users[0].id, message: 'Kudos for organizing the team building event. Everyone had a blast!' },
              { sender: users[0].id, recipient: users[2].id, message: 'Your code review feedback was incredibly helpful. Thanks for taking the time!' },
              { sender: users[3].id, recipient: users[1].id, message: 'Thanks for stepping in to lead the sprint when I was overwhelmed.' },
              { sender: users[4].id, recipient: users[2].id, message: 'Your documentation work is top-notch. Makes onboarding so much easier!' },
              { sender: users[1].id, recipient: users[4].id, message: 'Great job facilitating the retro today. Very insightful discussion!' },
              { sender: users[2].id, recipient: users[5].id, message: 'Appreciate your positive attitude in every meeting. Brightens the room!' }
            ];

            const insertKudos = db.prepare('INSERT INTO kudos (sender_id, recipient_id, message) VALUES (?, ?, ?)');
            messages.forEach(k => insertKudos.run(k.sender, k.recipient, k.message));
            insertKudos.finalize();
          }
        });
      }, 500);
    }
  });
}

module.exports = db;
