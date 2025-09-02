import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { OtpToken } from '../models/OtpToken.model';
import { User, IUser } from '../models/User.model';
import config from '../config';
import { sendOtpEmail } from './email.service';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client(config.GOOGLE_CLIENT_ID);

// generate a numeric 6-digit OTP as string
export const generateOtp = (): string => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit
  return otp;
};

// Create + store hashed OTP in DB with expiry; don't persist plaintext OTP
export const createAndSendOtp = async (email: string, name: string, dobIso: string) => {
  const otp = generateOtp();
  const saltRounds = config.OTP_SALT_ROUNDS;
  const othHash = await bcrypt.hash(otp, saltRounds);

  const expiresAt = new Date(Date.now() + config.OTP_EXPIRES_MINUTES * 60 * 1000);

  // replace any previous OTP for the email (optional)
  await OtpToken.deleteMany({ email });

  await OtpToken.create({
    email,
    othHash,
    expiresAt
  });

  // send the OTP via email
  await sendOtpEmail(email, otp);

  // never return OTP in API response
  return true;
};

// Verify OTP submitted by user
export const verifyOtpForEmail = async (email: string, otp: string): Promise<boolean> => {
  const tokenDoc = await OtpToken.findOne({ email }).sort({ createdAt: -1 }).lean();
  if (!tokenDoc) {
    return false;
  }

  const isMatch = await bcrypt.compare(otp, tokenDoc.othHash);
  if (!isMatch) return false;

  // delete used OTP token (one-time)
  await OtpToken.deleteMany({ email });
  return true;
};

// find or create user after OTP verification
export const findOrCreateUserByEmail = async (name: string, email: string, dobIso: string): Promise<IUser> => {
  let user = await User.findOne({ email });
  if (user) {
    // If user exists but provider is google and they try email flow, still allow but mark provider accordingly (here we keep stored provider)
    return user;
  }
  // create user
  user = await User.create({
    name,
    email,
    dob: new Date(dobIso),
    provider: 'email'
  });
  return user;
};

// Google sign-in verification
export const verifyGoogleIdToken = async (idToken: string) => {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: config.GOOGLE_CLIENT_ID
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    throw new Error('Unable to verify Google token');
  }

  const email = payload.email;
  const name = payload.name || 'Google User';
  const googleId = payload.sub;

  // If user exists, ensure provider is google
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name,
      email,
      dob: new Date(), // unknown - client may provide later
      provider: 'google',
      googleId
    } as any);
  } else if (user.provider !== 'google') {
    // If user previously registered via email but now uses Google, you might want to update provider or require linking.
    // For simplicity, we'll set googleId and provider to 'google' (production: present clear UX for account linking).
    user.googleId = googleId;
    user.provider = 'google';
    await user.save();
  }

  return user;
};
