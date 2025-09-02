import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
    name: string;
    email: string;
    dob: Date;
    provider: 'email' | 'google';
    googleId?: string;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        name: {type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        dob: { type: Date, required: true },
        provider: { type: String, enum: ['email', 'google'], default: 'email' },
        googleId: { type: String },
    },
    { timestamps: true }
);


export const User = model<IUser>('User', UserSchema); 