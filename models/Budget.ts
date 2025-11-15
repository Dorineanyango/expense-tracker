import mongoose, { Document, Schema } from 'mongoose'

export interface IBudget extends Document {
  userId: mongoose.Types.ObjectId
  category: string
  amount: number
  period: 'monthly' | 'yearly'
  startDate: Date
  createdAt: Date
}

const BudgetSchema = new Schema<IBudget>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: String,
    required: [true, 'Please provide a category'],
    trim: true,
  },
  amount: {
    type: Number,
    required: [true, 'Please provide a budget amount'],
    min: 0,
  },
  period: {
    type: String,
    enum: ['monthly', 'yearly'],
    default: 'monthly',
  },
  startDate: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

// Create unique compound index for userId and category
BudgetSchema.index({ userId: 1, category: 1 }, { unique: true })

export default mongoose.models.Budget || mongoose.model<IBudget>('Budget', BudgetSchema)
