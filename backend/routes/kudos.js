const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  const query = `
    SELECT
      k.id,
      k.message,
      k.created_at,
      sender.id as sender_id,
      sender.username as sender_name,
      recipient.id as recipient_id,
      recipient.username as recipient_name
    FROM kudos k
    JOIN users sender ON k.sender_id = sender.id
    JOIN users recipient ON k.recipient_id = recipient.id
    WHERE k.is_visible = 1
    ORDER BY k.created_at DESC
    LIMIT 10
  `;

  db.all(query, [], (err, kudos) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch kudos' });
    }
    res.json(kudos);
  });
});

router.post('/', (req, res) => {
  const { recipient_id, message } = req.body;
  const sender_id = req.user.id;

  if (!recipient_id || !message) {
    return res.status(400).json({ error: 'Recipient and message are required' });
  }

  if (message.length < 1 || message.length > 500) {
    return res.status(400).json({ error: 'Message must be between 1 and 500 characters' });
  }

  if (parseInt(recipient_id) === sender_id) {
    return res.status(400).json({ error: 'Cannot send kudos to yourself' });
  }

  db.get('SELECT id FROM users WHERE id = ?', [recipient_id], (err, user) => {
    if (err || !user) {
      return res.status(400).json({ error: 'Recipient not found' });
    }

    db.run(
      'INSERT INTO kudos (sender_id, recipient_id, message) VALUES (?, ?, ?)',
      [sender_id, recipient_id, message],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to create kudos' });
        }

        db.get(
          `SELECT
            k.id,
            k.message,
            k.created_at,
            sender.id as sender_id,
            sender.username as sender_name,
            recipient.id as recipient_id,
            recipient.username as recipient_name
          FROM kudos k
          JOIN users sender ON k.sender_id = sender.id
          JOIN users recipient ON k.recipient_id = recipient.id
          WHERE k.id = ?`,
          [this.lastID],
          (err, kudos) => {
            if (err) {
              return res.status(500).json({ error: 'Failed to retrieve created kudos' });
            }
            res.status(201).json(kudos);
          }
        );
      }
    );
  });
});

router.get('/users', (req, res) => {
  db.all('SELECT id, username FROM users ORDER BY username', [], (err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch users' });
    }
    res.json(users);
  });
});

router.get('/admin/hidden', (req, res) => {
  const query = `
    SELECT
      k.id,
      k.message,
      k.created_at,
      sender.id as sender_id,
      sender.username as sender_name,
      recipient.id as recipient_id,
      recipient.username as recipient_name
    FROM kudos k
    JOIN users sender ON k.sender_id = sender.id
    JOIN users recipient ON k.recipient_id = recipient.id
    WHERE k.is_visible = 0
    ORDER BY k.created_at DESC
  `;

  db.all(query, [], (err, kudos) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch hidden kudos' });
    }
    res.json(kudos);
  });
});

router.patch('/:id/hide', (req, res) => {
  const kudosId = req.params.id;

  db.run(
    'UPDATE kudos SET is_visible = 0 WHERE id = ?',
    [kudosId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to hide kudos' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Kudos not found' });
      }
      res.json({ success: true, message: 'Kudos hidden' });
    }
  );
});

router.patch('/:id/restore', (req, res) => {
  const kudosId = req.params.id;

  db.run(
    'UPDATE kudos SET is_visible = 1 WHERE id = ?',
    [kudosId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to restore kudos' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Kudos not found' });
      }
      res.json({ success: true, message: 'Kudos restored' });
    }
  );
});

module.exports = router;
