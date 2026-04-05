const express = require('express');
const router = express.Router();
const { setPin, verifyPin, getPinStatus } = require('../controllers/pinController');
const { protect } = require('../middleware/authMiddleware');

router.post('/set', protect, setPin);
router.post('/verify', protect, verifyPin);
router.get('/status', protect, getPinStatus);

module.exports = router;