const express = require('express');
const router = express.Router();
const {
  signup,
  verifyEmailOTP,
  verifyPhoneOTP,
  resendOTP,
  login,
  changePassword,
  getProfile,
  googleAuth
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/signup', signup);
router.post('/verify-email-otp', verifyEmailOTP);
router.post('/verify-phone-otp', verifyPhoneOTP);
router.post('/resend-otp', resendOTP);
router.post('/login', login);
router.post('/google', googleAuth);
router.post('/change-password', protect, changePassword);
router.get('/profile', protect, getProfile);

module.exports = router;