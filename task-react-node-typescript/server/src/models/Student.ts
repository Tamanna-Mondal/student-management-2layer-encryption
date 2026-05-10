import mongoose, { Document, Schema } from 'mongoose';

export interface IStudent extends Document {
  fullName: string;       // stored encrypted
  email: string;          // stored encrypted
  emailHash: string;      // SHA256 hash for fast lookup (not encrypted)
  phone: string;          // stored encrypted
  dateOfBirth: string;    // stored encrypted
  gender: string;         // stored encrypted
  address: string;        // stored encrypted
  courseEnrolled: string; // stored encrypted
  password: string;       // stored encrypted (also bcrypt-hashed before AES)
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema: Schema = new Schema(
  {
    fullName:       { type: String, required: true },
    email:          { type: String, required: true },
    emailHash:      { type: String, required: true, unique: true, index: true },
    phone:          { type: String, required: true },
    dateOfBirth:    { type: String, required: true },
    gender:         { type: String, required: true },
    address:        { type: String, required: true },
    courseEnrolled: { type: String, required: true },
    password:       { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IStudent>('Student', StudentSchema);
