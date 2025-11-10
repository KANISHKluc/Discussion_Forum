// server.js (replace your file with this)
require('dotenv').config();               // ensure .env is loaded very early
const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const PORT = process.env.PORT || 8080;
const db = require('./db.js');
const router = require('./routes');
const mongoose = require('mongoose');

// Middleware
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors());
app.use(express.json()); // safe default (in case some code expects it)

// Health check — useful to quickly verify DB state
app.get('/health', (req, res) => {
  const dbState = mongoose.connection.readyState; // 0 disconnected, 1 connected
  res.json({ ok: true, dbState });
});

// Routes
app.use('/api', router);

// Serving static files
app.use('/uploads', express.static(path.join(__dirname, '/../uploads')));
app.use(express.static(path.join(__dirname, '/../frontend/dist')));

// catch-all to serve frontend
app.get('*', (req, res) => {
  // don't swallow server-side errors here; just serve the SPA
  res.sendFile(path.join(__dirname, '/../frontend/dist/index.html'));
});

// central dev error handler (put after routes)
app.use((err, req, res, next) => {
  console.error('EXPRESS ERROR >>>', err.stack || err);
  res.status(err.status || 500).json({
    error: true,
    message: err.message || 'Internal Server Error',
    stack: err.stack ? err.stack.split('\n') : []
  });
});

// Start server only after DB connects
db.connect()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT} (DB connected)`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to DB — server not started. Error:', err);
    process.exit(1); // exit so you notice and fix the DB config
  });
