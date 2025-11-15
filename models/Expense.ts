/**
 * Expense Model
 * Tracks user expenses with categories and dates
 */

import mongoose, { Document, Schema } from 'mongoose'

// Expense interface for TypeScript
export interface IExpense extends Document {
  userId: mongoose.Types.ObjectId // Reference to user who owns this expense
  amount: number
  category: string
  description: string
  date: Date
  createdAt: Date
}

// Define Expense schema
const ExpenseSchema = new Schema<IExpense>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User', // Link to User model
    required: true,
  },
  amount: {
    type: Number,
    required: [true, 'Please provide an amount'],
  },
  category: {
    type: String,
    required: [true, 'Please provide a category'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    trim: true,
  },
  date: {
    type: Date,
    required: [true, 'Please provide a date'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

// Create compound index for faster queries by user and date
ExpenseSchema.index({ userId: 1, date: -1 })

// Export model, reusing existing one if available
export default mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema)
