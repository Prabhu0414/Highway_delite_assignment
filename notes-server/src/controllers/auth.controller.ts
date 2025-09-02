import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { signJwt } from '../utils/jwt.util';
import { findOrCreateUserByEmail } from '../services/auth.service';
import validator from 'validator';
import type { IUser } from '../models/User.model';

/**
 * Request OTP endpoint
 * body: { name, email, dob }
 */
export const requestOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, dob } = req.body;
    if (!name || !email || !dob) {
      return res.status(400).json({ ok: false, message: 'name, email, dob are required' });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ ok: false, message: 'invalid email' });
    }

    await authService.createAndSendOtp(email, name, dob);
    return res.json({ ok: true, message: 'OTP sent to email if that account exists (for privacy, response is generic)' });
  } catch (err) {
    next(err);
  }
};

/**
 * Verify OTP endpoint
 * body: { email, otp, name, dob }
 * After successful verification, user is found/created and JWT is returned
 */
export const verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, otp, name, dob } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ ok: false, message: 'email and otp required' });
    }

    const ok = await authService.verifyOtpForEmail(email, otp);
    if (!ok) return res.status(400).json({ ok: false, message: 'Invalid or expired OTP' });

    // find or create user
  const user = await findOrCreateUserByEmail(name ?? 'User', email, dob ?? new Date().toISOString()) as IUser;

  const token = signJwt({ userId: (user._id as any).toString(), email: user.email });

    return res.json({
      ok: true,
      message: `Welcome, ${user.name}`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        dob: user.dob,
        provider: user.provider
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Google Sign-in (backend)
 * body: { idToken }
 */
export const googleSignIn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ ok: false, message: 'idToken required' });

  const user = await authService.verifyGoogleIdToken(idToken) as IUser;
  const token = signJwt({ userId: (user._id as any).toString(), email: user.email });

    return res.json({
      ok: true,
      message: `Welcome, ${user.name}`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        provider: user.provider
      }
    });
  } catch (err) {
    next(err);
  }
};
