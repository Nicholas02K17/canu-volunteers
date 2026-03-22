const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');

// Middleware to check if admin
function isAdmin(req, res, next) {
  if (!req.session.userId || req.session.role !== 'admin') return res.redirect('/login.html');
  next();
}

// Get all pending users
router.get('/pending-users', isAdmin, async (req, res) => {
  try {
    const users = await User.find({ status: 'pending' }).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Approve user
router.post('/approve/:id', isAdmin, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { status: 'approved' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Reject user
router.post('/reject/:id', isAdmin, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { status: 'rejected' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Get all events with participant names
router.get('/events', isAdmin, async (req, res) => {
  try {
    const events = await Event.find().populate('participants', 'displayName email');
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Create event
router.post('/events', isAdmin, async (req, res) => {
  try {
    const { title, description, date, capacity } = req.body;
    await Event.create({ title, description, date, capacity });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Edit event
router.put('/events/:id', isAdmin, async (req, res) => {
  try {
    const { title, description, date, capacity } = req.body;
    await Event.findByIdAndUpdate(req.params.id, { title, description, date, capacity });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Delete event
router.delete('/events/:id', isAdmin, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Remove participant from event
router.post('/events/:eventId/remove/:userId', isAdmin, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    event.participants = event.participants.filter(p => p.toString() !== req.params.userId);
    await event.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;