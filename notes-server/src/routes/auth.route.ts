import { Router } from 'express';
import * as authController from '../controllers/auth.controller';

const router = Router();

// Request OTP for sign-up / login
router.post('/request-otp', authController.requestOtp);

// Verify OTP and return token + welcome
router.post('/verify-otp', authController.verifyOtp);

// Google sign in (client sends idToken)
router.post('/google', authController.googleSignIn);

export default router;
