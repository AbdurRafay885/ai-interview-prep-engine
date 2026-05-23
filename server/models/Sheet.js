import mongoose from 'mongoose';

const sheetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tech_stack: { type: String, required: true, trim: true },
  questions: [
    {
      number: { type: Number },
      q: { type: String, required: true },
      a: { type: String, required: true }
    }
  ]
}, { timestamps: true });

export default mongoose.model('Sheet', sheetSchema);