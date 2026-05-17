require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { authenticateToken } = require('./middleware/auth');
const { requireAdmin } = require('./middleware/admin');
const authRoutes = require('./routes/auth');
const kudosRoutes = require('./routes/kudos');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Kudos API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/kudos', authenticateToken, kudosRoutes);
app.use('/api/kudos/admin/hidden', authenticateToken, requireAdmin);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`Kudos API running on http://localhost:${PORT}`);
  console.log(`Test users: admin/admin123, alice/user123, bob/user123, etc.`);
});
