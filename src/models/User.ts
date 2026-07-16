import { Schema, model, models, type Model } from "mongoose";
import { USER_ROLES } from "@/domain/arua";

export interface IUser {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: (typeof USER_ROLES)[number];
  divisionId?: string;
  ward?: string;
  avatarUrl?: string;
  points: number;
  badges: string[];
  isActive: boolean;
  emailVerifiedAt?: Date;
  lastLoginAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: "citizen", index: true },
    divisionId: { type: String, index: true },
    ward: String,
    avatarUrl: String,
    points: { type: Number, default: 0, min: 0 },
    badges: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    emailVerifiedAt: Date,
    lastLoginAt: Date,
  },
  { timestamps: true },
);

export const User = (models.User as Model<IUser>) || model<IUser>("User", userSchema);
