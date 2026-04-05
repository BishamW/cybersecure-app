const nodemailer = require('nodemailer');

const createTransporter = () => nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmailOTP = async (toEmail, otp, username) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"CyberSecure App" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Your CyberSecure Verification Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #1a1a2e;">CyberSecure App</h2>
        <p>Hello <strong>${username}</strong>,</p>
        <p>Your email verification code is:</p>
        <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #4f46e5; text-align: center; padding: 20px; background: #f0f0ff; border-radius: 8px; margin: 20px 0;">
          ${otp}
        </div>
        <p>This code expires in <strong>10 minutes</strong>.</p>
        <p>If you did not request this, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="color: #888; font-size: 12px;">CyberSecure — Learn cybersecurity, stay safe online.</p>
      </div>
    `
  });
};

const sendBackupCodes = async (toEmail, username, codes) => {
  const transporter = createTransporter();
  const codeList = codes.map(c => `<li style="font-family: monospace; font-size: 18px; letter-spacing: 3px; padding: 6px 0;">${c}</li>`).join('');
  await transporter.sendMail({
    from: `"CyberSecure App" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Your CyberSecure Backup Codes — Save These Now',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #1a1a2e;">CyberSecure App — Backup Codes</h2>
        <p>Hello <strong>${username}</strong>,</p>
        <p>Your account has been created successfully. Below are your <strong>8 backup codes</strong>.</p>
        <p style="color: #e53e3e;"><strong>Important:</strong> Use these if voice CAPTCHA fails. Each code can only be used once.</p>
        <ul style="background: #f9f9f9; border-radius: 8px; padding: 20px 40px; margin: 20px 0;">
          ${codeList}
        </ul>
        <p>Store these somewhere safe — like a password manager or printed paper kept securely.</p>
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="color: #888; font-size: 12px;">CyberSecure — Learn cybersecurity, stay safe online.</p>
      </div>
    `
  });
};

const sendPasswordChangeReminder = async (toEmail, username, daysLeft) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"CyberSecure App" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Action Required: Change your CyberSecure password (${daysLeft} day left)`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #e53e3e;">Password Expiry Warning</h2>
        <p>Hello <strong>${username}</strong>,</p>
        <p>Your CyberSecure password will expire in <strong>${daysLeft} day(s)</strong>.</p>
        <p>Please log in and change your password before it expires, otherwise you will be locked out of the app.</p>
        <p style="color: #888; font-size: 12px;">CyberSecure — Learn cybersecurity, stay safe online.</p>
      </div>
    `
  });
};

module.exports = { sendEmailOTP, sendBackupCodes, sendPasswordChangeReminder };