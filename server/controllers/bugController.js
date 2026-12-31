import mongoose from 'mongoose';
import Bug from '../models/Bug.js';
import User from '../models/User.js';

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

const bugPopulate = [
  { path: 'reportedBy', select: 'name email role' },
  { path: 'assignedTo', select: 'name email role' }
];

export async function createBug(req, res) {
  try {
    const { title, description, priority, category, assignedTo, dueDate } = req.body;
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    if (assignedTo && !isValidId(assignedTo)) return res.status(400).json({ message: 'Invalid assigned developer ID' });
    if (assignedTo) {
      const developer = await User.findById(assignedTo);
      if (!developer) return res.status(400).json({ message: 'Assigned user not found' });
    }
    const bug = await Bug.create({
      title: title.trim(), description: description.trim(), priority, category,
      assignedTo: assignedTo || null, dueDate: dueDate || null, reportedBy: req.user._id
    });
    const populated = await Bug.findById(bug._id).populate(bugPopulate);
    res.status(201).json({ message: 'Bug created successfully', bug: populated });
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors)[0].message });
    console.error('Create bug error:', error);
    res.status(500).json({ message: 'Unable to create bug' });
  }
}

export async function getBugs(req, res) {
  try {
    const { search, status, priority, category, assignedTo, sort = 'newest' } = req.query;
    const filter = {};
    if (search) filter.title = { $regex: search, $options: 'i' };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = { $regex: `^${category}$`, $options: 'i' };
    if (assignedTo) {
      if (!isValidId(assignedTo)) return res.status(400).json({ message: 'Invalid assigned developer ID' });
      filter.assignedTo = assignedTo;
    }
    const bugs = await Bug.find(filter).populate(bugPopulate).sort({ createdAt: sort === 'oldest' ? 1 : -1 });
    res.json({ bugs });
  } catch (error) {
    console.error('Get bugs error:', error);
    res.status(500).json({ message: 'Unable to fetch bugs' });
  }
}

export async function getBug(req, res) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid bug ID' });
  const bug = await Bug.findById(req.params.id).populate(bugPopulate);
  if (!bug) return res.status(404).json({ message: 'Bug not found' });
  res.json({ bug });
}

export async function updateBug(req, res) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid bug ID' });
  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });

    const canUpdate = req.user.role === 'Admin' || req.user.role === 'Developer' ||
      String(bug.reportedBy) === String(req.user._id);
    if (!canUpdate) return res.status(403).json({ message: 'You do not have permission to update this bug' });

    const allowed = ['title', 'description', 'priority', 'status', 'category', 'assignedTo', 'dueDate'];
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) {
        if (key === 'assignedTo') {
          if (req.body[key] && !isValidId(req.body[key])) return res.status(400).json({ message: 'Invalid assigned developer ID' });
          if (req.body[key]) {
            const user = await User.findById(req.body[key]);
            if (!user) return res.status(400).json({ message: 'Assigned user not found' });
          }
        }
        bug[key] = req.body[key] === '' ? null : req.body[key];
      }
    }
    await bug.save();
    const populated = await Bug.findById(bug._id).populate(bugPopulate);
    res.json({ message: 'Bug updated successfully', bug: populated });
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors)[0].message });
    console.error('Update bug error:', error);
    res.status(500).json({ message: 'Unable to update bug' });
  }
}

export async function deleteBug(req, res) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid bug ID' });
  const bug = await Bug.findById(req.params.id);
  if (!bug) return res.status(404).json({ message: 'Bug not found' });
  await Bug.findByIdAndDelete(req.params.id);
  res.json({ message: 'Bug deleted successfully' });
}

export async function getStats(req, res) {
  try {
    const [total, open, inProgress, resolved, closed, critical, recent, mine] = await Promise.all([
      Bug.countDocuments(),
      Bug.countDocuments({ status: 'Open' }),
      Bug.countDocuments({ status: 'In Progress' }),
      Bug.countDocuments({ status: 'Resolved' }),
      Bug.countDocuments({ status: 'Closed' }),
      Bug.countDocuments({ priority: 'Critical' }),
      Bug.find().populate(bugPopulate).sort({ createdAt: -1 }).limit(5),
      Bug.find({ assignedTo: req.user._id }).populate(bugPopulate).sort({ createdAt: -1 }).limit(5)
    ]);
    res.json({
      stats: { total, open, inProgress, resolved, closed, critical },
      recent, myTasks: mine
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Unable to fetch dashboard statistics' });
  }
}

export async function getMyTasks(req, res) {
  try {
    const bugs = await Bug.find({ assignedTo: req.user._id }).populate(bugPopulate).sort({ dueDate: 1, createdAt: -1 });
    res.json({ bugs });
  } catch (error) {
    console.error('My tasks error:', error);
    res.status(500).json({ message: 'Unable to fetch assigned tasks' });
  }
}

