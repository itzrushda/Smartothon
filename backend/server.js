const path = require('path');
const cors = require('cors');
const express = require('express');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const clRoutes = require('./routes/cl');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cl', clRoutes);
app.get('/', (req, res) => {
  res.send('Smart-o-thon Backend Running Successfully 🚀');
});

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required in backend/.env');
  }

  const db = connectDB();
  await db.collection('admins').limit(1).get();

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

startServer().catch((error) => {
  console.error('Failed to start backend:', error);
  process.exit(1);
});
