const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const competencyRoutes = require('./routes/competencyRoutes');
const laboranRoutes = require('./routes/laboranRoutes');
const dosenRoutes = require('./routes/dosenRoutes');
const sekjurRoutes = require('./routes/sekjurRoutes');
const kajurRoutes = require('./routes/kajurRoutes');
const kpsRoutes = require('./routes/kpsRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS'));
    },
    credentials: true,
  })
);

app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    status: 'success',
    message: 'API server_pbm SIAP-PBM aktif',
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.json({
      status: 'success',
      database: 'connected',
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      database: 'disconnected',
      message: error.message,
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/competency', competencyRoutes);
app.use('/api/laboran', laboranRoutes);
app.use('/api/dosen', dosenRoutes);
app.use('/api/sekjur', sekjurRoutes);
app.use('/api/kajur', kajurRoutes);
app.use('/api/kps', kpsRoutes);

app.listen(PORT, () => {
  console.log(`server_pbm berjalan di http://localhost:${PORT}`);
});
