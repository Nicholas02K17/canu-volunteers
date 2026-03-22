const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/User');

// Register
router.post('/register', async (req, res) => {
  try {
    const { displayName, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.redirect('/register.html?error=Email already in use');
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ displayName, email, password: hashed });
    res.redirect('/login.html?msg=Account created! Wait for admin approval.');
  } catch (err) {
    console.error(err);
    res.redirect('/register.html?error=Something went wrong');
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.redirect('/login.html?error=Invalid credentials');
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.redirect('/login.html?error=Invalid credentials');
    if (user.status === 'pending') return res.redirect('/login.html?error=Your account is awaiting admin approval');
    if (user.status === 'rejected') return res.redirect('/login.html?error=Your account has been rejected');
    req.session.userId = user._id;
    req.session.role = user.role;
    if (user.role === 'admin') return res.redirect('/admin.html');
    res.redirect('/dashboard.html');
  } catch (err) {
    console.error(err);
    res.redirect('/login.html?error=Something went wrong');
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login.html');
});

module.exports = router;