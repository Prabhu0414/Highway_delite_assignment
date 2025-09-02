import jwt from 'jsonwebtoken';
import config from '../config';


export interface JwtPayload {
  userId: string;
  email: string;
}


export const signJwt = (payload: JwtPayload) => {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN as any });
};

export const verifyJwt = (token: string): JwtPayload => {
  const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload;
  return decoded;
};
