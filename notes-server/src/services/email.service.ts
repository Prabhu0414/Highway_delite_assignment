import nodemailer from 'nodemailer';
import config from '../config';
import logger from '../utils/logger';

const transporter = nodemailer.createTransport({
  host: config.SMTP_HOST,
  port: config.SMTP_PORT,
  secure: config.SMTP_PORT === 465, // true for 465, false for other ports
  auth: {
    user: config.SMTP_USER,
    pass: config.SMTP_PASS
  }
});

// Send OTP email (HTML)
export const sendOtpEmail = async (to: string, otp: string) => {
  const html = `
    <div style="font-family: Arial, sans-serif; line-height:1.4">
      <h2>One Time Password (OTP)</h2>
      <p>Use the code below to complete your signup / login. This code expires in ${config.OTP_EXPIRES_MINUTES} minutes.</p>
      <h3 style="letter-spacing: 2px;">${otp}</h3>
      <p>If you didn't request this, ignore this email.</p>
    </div>
  `;

  const mailOptions = {
    from: config.EMAIL_FROM,
    to,
    subject: 'Your OTP for Note App',
    html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info('OTP email sent', info);
    return info;
  } catch (err) {
    logger.error('Error sending OTP email', err);
    throw err;
  }
};
