import mongoose from 'mongoose'

const RecurringExpenseSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  category: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  frequency: {
    type: String,
    enum: ['weekly', 'monthly', 'yearly'],
    required: true,
    default: 'monthly',
  },
  nextDueDate: {
    type: Date,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

RecurringExpenseSchema.index({ userId: 1, nextDueDate: 1 })

export default mongoose.models.RecurringExpense || mongoose.model('RecurringExpense', RecurringExpenseSchema)
