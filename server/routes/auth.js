const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register endpoint - comment out or protect after initial use
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username & password' });
  try {
    const exists = await Admin.findOne({ username });
    if (exists) return res.status(400).json({ error: 'user exists' });
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    const a = new Admin({ username, passwordHash: hash });
    await a.save();
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username & password' });
  try {
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(400).json({ error: 'invalid' });
    const match = await bcrypt.compare(password, admin.passwordHash);
    if (!match) return res.status(400).json({ error: 'invalid' });
    const token = jwt.sign({ id: admin._id, username: admin.username }, process.env.JWT_SECRET, { expiresIn: '12h' });
    res.json({ token });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
