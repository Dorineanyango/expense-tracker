/**
 * Income Model
 * Tracks user income from various sources
 */

import mongoose from 'mongoose'

// Define Income schema
const IncomeSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true, // Index for faster user-specific queries
  },
  amount: {
    type: Number,
    required: true,
    min: 0, // Prevent negative income
  },
  source: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other'], // Predefined categories
    required: true,
    default: 'Other',
  },
  date: {
    type: Date,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

// Create compound index for efficient queries
IncomeSchema.index({ userId: 1, date: -1 })

// Export model
export default mongoose.models.Income || mongoose.model('Income', IncomeSchema)
