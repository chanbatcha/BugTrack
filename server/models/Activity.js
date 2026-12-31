import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  bug: { type: mongoose.Schema.Types.ObjectId, ref: 'Bug', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  actionType: {
    type: String,
    enum: [
      'bug_created', 'title_changed', 'description_changed', 'category_changed',
      'status_changed', 'priority_changed', 'assigned', 'reassigned', 'unassigned'
    ],
    required: true
  },
  description: { type: String, required: true, trim: true },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('Activity', activitySchema);
