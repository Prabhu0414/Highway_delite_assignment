import dotenv from 'dotenv';
dotenv.config();

const {
  mongoURI = '',
  JWT_SECRET = 'change_me',
  JWT_EXPIRES_IN = '7d',
  OTP_EXPIRES_MINUTES = '10',
  OTP_SALT_ROUNDS = '10',
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  EMAIL_FROM,
  GOOGLE_CLIENT_ID,
  PORT = 4000
} = process.env;

if (!mongoURI) {
  throw new Error('MONGO_URI is required in env');
}

import type { Secret } from "jsonwebtoken";

interface Config {
  mongoURI: string;
  JWT_SECRET: Secret;
  JWT_EXPIRES_IN: string;
  OTP_EXPIRES_MINUTES: number;
  OTP_SALT_ROUNDS: number;
  SMTP_HOST?: string;
  SMTP_PORT?: number;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  EMAIL_FROM?: string;
  GOOGLE_CLIENT_ID?: string;
  PORT: number;
}

const config: Config = {
  mongoURI,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  OTP_EXPIRES_MINUTES: Number(OTP_EXPIRES_MINUTES),
  OTP_SALT_ROUNDS: Number(OTP_SALT_ROUNDS),
  SMTP_HOST,
  SMTP_PORT: SMTP_PORT ? Number(SMTP_PORT) : undefined,
  SMTP_USER,
  SMTP_PASS,
  EMAIL_FROM,
  GOOGLE_CLIENT_ID,
  PORT: Number(PORT)
};

export default config;
