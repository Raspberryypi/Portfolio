const express = require('express');
const mongoose = require('mongoose');
const data = require('./data');
const Message = require('./models/Message');
const Project = require('./models/Project');
const app = express();

// Hosts put a proxy in front of the server; this reads the visitor's address
app.set('trust proxy', 1);
// In production, Express also serves the built React site
app.use(express.static(require('path').join(__dirname, '../client/dist')));

app.use(express.json({ limit: '10kb' })); // reads JSON sent by React

// The secret address comes from the .env file, never from the code
// Reuse one connection; try again later if it failed
let connecting;
function connectDB() {
  if (!process.env.MONGODB_URI) return Promise.resolve();
  connecting ||= mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => {
      connecting = undefined;
      console.error('MongoDB error:', err.message);
    });
  return connecting;
}
connectDB(); // start connecting right away

app.get('/api/portfolio', async (req, res) => {
  let { projects } = data; // backup copy
  await connectDB();
  if (mongoose.connection.readyState === 1) {
    try {
      const saved = await Project.find().sort({ id: 1 }).lean(); // lean = plain objects
      if (saved.length) projects = saved;
    } catch (err) {
      console.error('Could not load projects:', err.message);
    }
  }
  res.json({ ...data, projects });
});

// Allow each visitor 5 attempts every 15 minutes (kept in memory)
const attempts = new Map();
function limit(req, res, next) {
  const now = Date.now();
  const recent = (attempts.get(req.ip) || []).filter((t) => now - t < 15 * 60 * 1000);
  if (recent.length >= 5) {
    return res.status(429).json({ error: 'Too many messages. Try again later.' });
  }
  attempts.set(req.ip, [...recent, now]);
  next(); // continue to the route
}

app.post('/api/messages', limit, async (req, res) => {
  await connectDB();
  if (mongoose.connection.readyState !== 1) { // 1 means connected
    return res.status(503).json({ error: 'The database is not connected.' });
  }
  try {
    const { name, email, message } = req.body || {};
    await Message.create({ name, email, message });
    res.status(201).json({ ok: true });
  } catch (err) {
    const invalid = err.name === 'ValidationError' || err.name === 'CastError';
    res.status(invalid ? 400 : 500).json({
      error: invalid ? 'Check your name, email and message.' : 'Could not save your message.',
    });
  }
});

const PORT = process.env.PORT || 5000; // the host chooses the port
app.listen(PORT, () => console.log('Running on port ' + PORT));
