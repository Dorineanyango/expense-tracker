/**
 * User Model
 * Defines the schema for user accounts with authentication
 */

import mongoose, { Document, Schema } from 'mongoose'

// User interface for TypeScript type safety
export interface IUser extends Document {
  email: string
  password: string // Stored as bcrypt hash
  username: string
  createdAt: Date
}

// Define the User schema with validation rules
const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true, // Prevent duplicate accounts
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6, // Minimum password length
  },
  username: {
    type: String,
    required: [true, 'Please provide a username'],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now, // Auto-set timestamp
  },
})

// Export the model, reusing existing one if available (for hot reload)
export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
