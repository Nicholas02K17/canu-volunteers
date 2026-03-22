const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('❌ MongoDB error:', err));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));

// Routes
const authRoutes = require('./routes/auth');
app.use('/auth', authRoutes);

const eventRoutes = require('./routes/events');
app.use('/events', eventRoutes);

const adminRoutes = require('./routes/admin');
app.use('/admin-api', adminRoutes);

// Protected page guards — BEFORE static files
app.get('/dashboard.html', (req, res, next) => {
  if (!req.session.userId) return res.redirect('/login.html');
  if (req.session.role === 'admin') return res.redirect('/admin.html');
  next();
});

app.get('/admin.html', (req, res, next) => {
  if (!req.session.userId) return res.redirect('/login.html');
  if (req.session.role !== 'admin') return res.redirect('/dashboard.html');
  next();
});

// Redirect root to login
app.get('/', (req, res) => {
  res.redirect('/login.html');
});

// Serve static files AFTER guards
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));