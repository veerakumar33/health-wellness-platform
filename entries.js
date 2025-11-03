const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const HealthEntry = require('../models/HealthEntry');


// simple auth middleware
function auth(req, res, next) {
const token = req.header('x-auth-token');
if (!token) return res.status(401).json({ msg: 'No token' });
try {
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded;
next();
} catch (err) {
res.status(401).json({ msg: 'Token invalid' });
}
}


// Create entry
router.post('/', auth, async (req, res) => {
try {
const entry = new HealthEntry({ user: req.user.id, ...req.body });
await entry.save();
res.json(entry);
} catch (err) {
console.error(err);
res.status(500).send('Server error');
}
});


// Get entries for a user (or if provider, allow query param ?user=...)
router.get('/', auth, async (req, res) => {
try {
const queryUser = req.query.user;
const userId = req.user.role === 'provider' && queryUser ? queryUser : req.user.id;
const entries = await HealthEntry.find({ user: userId }).sort({ date: -1 });
res.json(entries);
} catch (err) {
console.error(err);
res.status(500).send('Server error');
}
});


module.exports = router;