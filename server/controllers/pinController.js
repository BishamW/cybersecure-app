const User = require('../models/User');
const bcrypt = require('bcryptjs');

// ─── SET PIN ──────────────────────────────────────────────
const setPin = async (req, res) => {
  try {
    const { pin } = req.body;

    if (!pin || pin.length !== 6 || !/^\d{6}$/.test(pin)) {
      return res.status(400).json({ message: 'PIN must be exactly 6 digits' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const salt = await bcrypt.genSalt(10);
    const hashedPin = await bcrypt.hash(pin, salt);

    user.pin = hashedPin;
    user.pinSetAt = new Date();
    await user.save();

    res.json({ message: 'PIN set successfully' });

  } catch (error) {
    console.error('Set PIN error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── VERIFY PIN ───────────────────────────────────────────
const verifyPin = async (req, res) => {
  try {
    const { pin } = req.body;

    if (!pin || !/^\d{6}$/.test(pin)) {
      return res.status(400).json({ message: 'PIN must be 6 digits' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.pin) {
      return res.status(400).json({ message: 'No PIN set. Please set a PIN first.' });
    }

    const isValid = await bcrypt.compare(pin, user.pin);
    if (!isValid) {
      return res.status(401).json({ message: 'Incorrect PIN' });
    }

    // Reset the 24h timer
    user.pinSetAt = new Date();
    await user.save();

    res.json({ message: 'PIN verified successfully', pinVerified: true });

  } catch (error) {
    console.error('Verify PIN error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── CHECK PIN STATUS ─────────────────────────────────────
const getPinStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({
      pinSet: !!user.pin,
      pinRequired: user.isPinRequired()
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { setPin, verifyPin, getPinStatus };