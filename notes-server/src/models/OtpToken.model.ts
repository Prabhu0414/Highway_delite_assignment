import { Schema, model, Document } from "mongoose";

export interface IOtpToken extends Document {
    email: string;
    othHash: string;
    createdAt: Date;
    expiresAt: Date;
}

const OtpTokenSchema = new Schema<IOtpToken>({
    email: { type: String, required: true, lowercase: true, trim: true, index: true, },
    othHash: { type: String, required: true },
    createdAt: {type: Date, default: Date.now,},
    expiresAt: { type: Date, required: true }
},
{ timestamps: true }
);       

OtpTokenSchema.index({ "expiresAt": 1 }, { expireAfterSeconds: 0 });

export const OtpToken = model<IOtpToken>('OtpToken', OtpTokenSchema);