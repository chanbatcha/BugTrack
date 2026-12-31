import mongoose from 'mongoose';
import Activity from '../models/Activity.js';
import Bug from '../models/Bug.js';

export async function recordActivity(activity) {
  try {
    return await Activity.create(activity);
  } catch (error) {
    console.error('Unable to record bug activity:', error.message);
    return null;
  }
}

export async function getBugActivities(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid bug ID' });
  }

  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });

    const activities = await Activity.find({ bug: bug._id })
      .populate('user', 'name')
      .sort({ timestamp: -1 });
    res.json({ activities });
  } catch (error) {
    console.error('Get bug activity error:', error);
    res.status(500).json({ message: 'Unable to fetch bug activity' });
  }
}
