import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  bug: { type: mongoose.Schema.Types.ObjectId, ref: 'Bug', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: [true, 'Comment text is required'], trim: true, maxlength: 5000 }
}, { timestamps: true });

export default mongoose.model('Comment', commentSchema);
