const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { checkPasswordStrength } = require('../utils/passwordChecker');
const { generateOTP, generateBackupCodes, getOtpExpiry } = require('../utils/otpGenerator');
const { sendEmailOTP, sendBackupCodes, sendPasswordChangeReminder } = require('../utils/mailer');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// ─── SIGNUP ───────────────────────────────────────────────
const signup = async (req, res) => {
  try {
    const { username, email, phone, password } = req.body;

    if (!username || !email || !phone || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

// Email format validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
  return res.status(400).json({ message: 'Invalid email format' });
}

// Real email domain validation
const allowedDomains = [
  'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'live.com',
  'icloud.com', 'me.com', 'mac.com', 'protonmail.com', 'proton.me',
  'tutanota.com', 'zoho.com', 'aol.com', 'ymail.com', 'msn.com',
  'googlemail.com', 'mail.com', 'gmx.com', 'gmx.net', 'yandex.com',
  'rediffmail.com', 'inbox.com', 'fastmail.com', 'hey.com',
  // Common university/college domains
  'edu.np', 'ac.np', 'edu', 'ac.uk', 'edu.au'
];

const emailDomain = email.split('@')[1].toLowerCase();
if (!allowedDomains.includes(emailDomain)) {
  return res.status(400).json({ 
    message: `Email domain "${emailDomain}" is not allowed. Please use a real email provider like Gmail, Yahoo, or Outlook.` 
  });
}
    // Phone format validation
    const phoneRegex = /^\+?[1-9]\d{7,14}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ message: 'Invalid phone number format' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { phone }]
    });
    if (existingUser) {
      return res.status(400).json({ message: 'Invalid data error' });
    }

    // Password strength check
    const strengthResult = checkPasswordStrength(password);
    if (!strengthResult.passed) {
      return res.status(400).json({
        message: 'Password does not meet requirements',
        feedback: strengthResult.feedback,
        strength: strengthResult.strength
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate OTPs
    const emailOtp = generateOTP();
    const phoneOtp = generateOTP();
    const otpExpiry = getOtpExpiry();

    // Generate backup codes
    const rawBackupCodes = generateBackupCodes();
    const hashedBackupCodes = await Promise.all(
      rawBackupCodes.map(code => bcrypt.hash(code, 10))
    );

    // Create user
    const user = await User.create({
      username,
      email: email.toLowerCase(),
      phone,
      password: hashedPassword,
      passwordHistory: [hashedPassword],
      emailOtp: { code: emailOtp, expiresAt: otpExpiry },
      phoneOtp: { code: phoneOtp, expiresAt: otpExpiry },
      backupCodes: hashedBackupCodes
    });

    // Send email OTP
    try {
      await sendEmailOTP(user.email, emailOtp, username);
      console.log('Email OTP sent to:', user.email);
    } catch (emailError) {
      console.log('Email OTP failed (check EMAIL_PASS in .env):', emailError.message);
    }

    // Send backup codes email
    try {
      await sendBackupCodes(user.email, username, rawBackupCodes);
      console.log('Backup codes sent to:', user.email);
    } catch (emailError) {
      console.log('Backup codes email failed:', emailError.message);
    }

    // Send SMS OTP via Twilio if configured
    if (
      process.env.TWILIO_ACCOUNT_SID !== 'your_twilio_sid' &&
      process.env.TWILIO_ACCOUNT_SID
    ) {
      try {
        const twilio = require('twilio');
        const client = twilio(
          process.env.TWILIO_ACCOUNT_SID,
          process.env.TWILIO_AUTH_TOKEN
        );
        await client.messages.create({
          body: `Your CyberSecure verification code is: ${phoneOtp}. Valid for 10 minutes.`,
          from: process.env.TWILIO_PHONE,
          to: phone
        });
      } catch (smsError) {
        console.log('SMS not sent (Twilio not configured):', smsError.message);
      }
    } else {
      console.log(`[DEV] Phone OTP for ${phone}: ${phoneOtp}`);
    }

    res.status(201).json({
      message: 'Account created. Check your email for verification codes and backup codes.',
      userId: user._id,
      requiresEmailVerification: true,
      requiresPhoneVerification: true,
      devEmailOtp: emailOtp,
      devPhoneOtp: phoneOtp
    });

  } catch (error) {
    console.error('Signup error:', error.message);
    res.status(500).json({ message: 'Server error during signup', detail: error.message });
  }
};

// ─── VERIFY EMAIL OTP ─────────────────────────────────────
const verifyEmailOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp) {
      return res.status(400).json({ message: 'userId and otp are required' });
    }
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!user.emailOtp.code || !user.emailOtp.expiresAt) {
      return res.status(400).json({ message: 'No OTP found. Request a new one.' });
    }
    if (new Date() > new Date(user.emailOtp.expiresAt)) {
      return res.status(400).json({ message: 'OTP has expired. Request a new one.' });
    }
    if (user.emailOtp.code !== otp.trim()) {
      return res.status(400).json({ message: 'Incorrect OTP. Try again.' });
    }
    user.emailVerified = true;
    user.emailOtp = { code: null, expiresAt: null };
    await user.save();
    res.json({ message: 'Email verified successfully', emailVerified: true });
  } catch (error) {
    console.error('Email OTP error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── VERIFY PHONE OTP ─────────────────────────────────────
const verifyPhoneOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp) {
      return res.status(400).json({ message: 'userId and otp are required' });
    }
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!user.phoneOtp.code || !user.phoneOtp.expiresAt) {
      return res.status(400).json({ message: 'No OTP found. Request a new one.' });
    }
    if (new Date() > new Date(user.phoneOtp.expiresAt)) {
      return res.status(400).json({ message: 'OTP has expired. Request a new one.' });
    }
    if (user.phoneOtp.code !== otp.trim()) {
      return res.status(400).json({ message: 'Incorrect OTP. Try again.' });
    }
    user.phoneVerified = true;
    user.phoneOtp = { code: null, expiresAt: null };
    await user.save();
    res.json({ message: 'Phone verified successfully', phoneVerified: true });
  } catch (error) {
    console.error('Phone OTP error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── RESEND OTP ───────────────────────────────────────────
const resendOTP = async (req, res) => {
  try {
    const { userId, type } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const newOtp = generateOTP();
    const expiry = getOtpExpiry();
    if (type === 'email') {
      user.emailOtp = { code: newOtp, expiresAt: expiry };
      await user.save();
      await sendEmailOTP(user.email, newOtp, user.username);
      res.json({ message: 'Email OTP resent successfully' });
    } else if (type === 'phone') {
      user.phoneOtp = { code: newOtp, expiresAt: expiry };
      await user.save();
      console.log(`[DEV] New Phone OTP for ${user.phone}: ${newOtp}`);
      res.json({ message: 'Phone OTP resent successfully' });
    } else {
      res.status(400).json({ message: 'Invalid type. Use "email" or "phone"' });
    }
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── LOGIN ────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password, backupCode } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.emailVerified) {
      return res.status(401).json({
        message: 'Please verify your email first',
        userId: user._id,
        requiresEmailVerification: true
      });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.isPasswordExpired()) {
      return res.status(403).json({
        message: 'Your password has expired. Please change it to continue.',
        passwordExpired: true,
        userId: user._id,
        token: generateToken(user._id)
      });
    }
    if (backupCode) {
      let backupValid = false;
      let usedIndex = -1;
      for (let i = 0; i < user.backupCodes.length; i++) {
        const match = await bcrypt.compare(backupCode.toUpperCase(), user.backupCodes[i]);
        if (match) { backupValid = true; usedIndex = i; break; }
      }
      if (!backupValid) {
        return res.status(401).json({ message: 'Invalid backup code' });
      }
      user.backupCodes.splice(usedIndex, 1);
    }
    const daysLeft = user.daysUntilPasswordExpiry();
    if (daysLeft === 1) {
      try {
        await sendPasswordChangeReminder(user.email, user.username, daysLeft);
      } catch (e) {
        console.log('Reminder email failed:', e.message);
      }
    }
    user.lastLogin = new Date();
    await user.save();
    const token = generateToken(user._id);
    const pinRequired = user.isPinRequired();
    res.json({
      message: 'Login successful',
      token,
      userId: user._id,
      username: user.username,
      pinRequired,
      pinSet: !!user.pin,
      daysUntilPasswordExpiry: daysLeft,
      passwordExpiringSoon: daysLeft <= 2
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// ─── CHANGE PASSWORD ──────────────────────────────────────
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }
    const strengthResult = checkPasswordStrength(newPassword);
    if (!strengthResult.passed) {
      return res.status(400).json({
        message: 'New password does not meet requirements',
        feedback: strengthResult.feedback,
        strength: strengthResult.strength
      });
    }
    const historyToCheck = user.passwordHistory.slice(-5);
    for (const oldHash of historyToCheck) {
      const isReused = await bcrypt.compare(newPassword, oldHash);
      if (isReused) {
        return res.status(400).json({ message: 'You cannot reuse any of your last 5 passwords' });
      }
    }
    const salt = await bcrypt.genSalt(12);
    const newHash = await bcrypt.hash(newPassword, salt);
    user.password = newHash;
    user.passwordHistory.push(newHash);
    if (user.passwordHistory.length > 10) {
      user.passwordHistory = user.passwordHistory.slice(-10);
    }
    user.passwordChangedAt = new Date();
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── GET PROFILE ──────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      '-password -passwordHistory -backupCodes -emailOtp -phoneOtp -pin'
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({
      user,
      daysUntilPasswordExpiry: user.daysUntilPasswordExpiry(),
      passwordExpired: user.isPasswordExpired(),
      pinRequired: user.isPinRequired()
    });
 } catch (error) {
  console.error('Get profile error:', error);
  res.status(500).json({ message: 'Server error' });
}
};

const googleAuth = async (req, res) => {
  try {
    const { token } = req.body;
    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const { email, name, sub } = ticket.getPayload();

    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      const randomPass = require('crypto').randomBytes(32).toString('hex');
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(randomPass, salt);
      const rawBackupCodes = generateBackupCodes();
      const hashedBackupCodes = await Promise.all(
        rawBackupCodes.map(code => bcrypt.hash(code, 10))
      );
      user = await User.create({
        username: name,
        email: email.toLowerCase(),
        phone: `google_${sub}`,
        password: hashedPassword,
        passwordHistory: [hashedPassword],
        emailVerified: true,
        phoneVerified: true,
        backupCodes: hashedBackupCodes
      });
      try {
        await sendBackupCodes(user.email, name, rawBackupCodes);
      } catch (e) {
        console.log('Backup codes email failed:', e.message);
      }
    }

    const authToken = generateToken(user._id);
    res.json({
      message: 'Google login successful',
      token: authToken,
      userId: user._id,
      username: user.username,
      pinRequired: user.isPinRequired(),
      pinSet: !!user.pin
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(401).json({ message: 'Google authentication failed' });
  }
};

module.exports = {
  signup,
  verifyEmailOTP,
  verifyPhoneOTP,
  resendOTP,
  login,
  changePassword,
  getProfile,
  googleAuth
};