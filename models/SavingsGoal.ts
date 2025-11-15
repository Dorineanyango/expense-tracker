/**
 * Savings Goal Model
 * Tracks financial goals with progress and priority-based allocation
 */

import mongoose from 'mongoose'

// Define Savings Goal schema
const savingsGoalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  targetAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  currentAmount: {
    type: Number,
    default: 0,
    min: 0,
  },
  deadline: {
    type: Date,
    required: true,
  },
  category: {
    type: String,
    enum: ['Emergency Fund', 'Vacation', 'Education', 'Home', 'Car', 'Investment', 'Other'],
    default: 'Other',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
  notes: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
})

savingsGoalSchema.index({ userId: 1, isCompleted: 1 })

export default mongoose.models.SavingsGoal || mongoose.model('SavingsGoal', savingsGoalSchema)
