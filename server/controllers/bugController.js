import mongoose from 'mongoose';
import Bug from '../models/Bug.js';
import User from '../models/User.js';
import { recordActivity } from './activityController.js';

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function hasMeaningfulText(value) {
  return typeof value === 'string' && value.replace(/[\'"]/g, '').trim().length > 0;
}

const bugPopulate = [
  { path: 'reportedBy', select: 'name email role' },
  { path: 'assignedTo', select: 'name email role' }
];

export async function createBug(req, res) {
  try {
    const { priority, category, assignedTo, dueDate } = req.body || {};
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    if (!hasMeaningfulText(title)) return res.status(400).json({ message: 'Bug name must contain text, not only spaces or quotation marks.' });
    if (!hasMeaningfulText(description)) return res.status(400).json({ message: 'Description must contain text, not only spaces or quotation marks.' });
    if (assignedTo && !isValidId(assignedTo)) return res.status(400).json({ message: 'Invalid assigned developer ID' });
    if (assignedTo) {
      const developer = await User.findById(assignedTo);
      if (!developer) return res.status(400).json({ message: 'Assigned user not found' });
    }
    const bug = await Bug.create({
      title: title.trim(), description: description.trim(), priority, category,
      assignedTo: assignedTo || null, dueDate: dueDate || null, reportedBy: req.user._id
    });
    await recordActivity({
      bug: bug._id,
      user: req.user._id,
      actionType: 'bug_created',
      description: 'Bug created'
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

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const allowed = ['title', 'description', 'priority', 'status', 'category', 'assignedTo', 'dueDate'];
    const activityEvents = [];
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        if (key === 'title' || key === 'description' || key === 'category') {
          const value = typeof body[key] === 'string' ? body[key].trim() : body[key];
          if ((key === 'title' || key === 'description') && !hasMeaningfulText(value)) {
            const field = key === 'title' ? 'Bug name' : 'Description';
            return res.status(400).json({ message: `${field} must contain text, not only spaces or quotation marks.` });
          }
          const previousValue = bug[key] ?? '';
          const nextValue = value ?? '';
          if (String(previousValue) !== String(nextValue)) {
            const labels = { title: 'Title', description: 'Description', category: 'Category' };
            activityEvents.push({
              actionType: `${key}_changed`,
              description: `${labels[key]} changed from "${previousValue}" to "${nextValue}"`
            });
          }
          bug[key] = value;
          continue;
        }
        if (key === 'status' || key === 'priority') {
          const value = body[key] === '' ? null : body[key];
          if (value !== bug[key]) {
            const label = key === 'status' ? 'Status' : 'Priority';
            activityEvents.push({
              actionType: key === 'status' ? 'status_changed' : 'priority_changed',
              description: `${label} changed from ${bug[key]} to ${value}`
            });
          }
          bug[key] = value;
          continue;
        }
        if (key === 'assignedTo') {
          const previousAssignee = bug.assignedTo ? String(bug.assignedTo) : null;
          let assignedUser = null;
          if (body[key] && !isValidId(body[key])) return res.status(400).json({ message: 'Invalid assigned developer ID' });
          if (body[key]) {
            assignedUser = await User.findById(body[key]);
            if (!assignedUser) return res.status(400).json({ message: 'Assigned user not found' });
          }
          const nextAssignee = body[key] ? String(body[key]) : null;
          if (previousAssignee && !nextAssignee) {
            activityEvents.push({ actionType: 'unassigned', description: 'Bug unassigned' });
          } else if (nextAssignee && nextAssignee !== previousAssignee) {
            activityEvents.push({
              actionType: previousAssignee ? 'reassigned' : 'assigned',
              description: `${previousAssignee ? 'Bug reassigned' : 'Bug assigned'} to ${assignedUser.name}`
            });
          }
        }
        bug[key] = body[key] === '' ? null : body[key];
      }
    }
    await bug.save();
    for (const activity of activityEvents) {
      await recordActivity({ bug: bug._id, user: req.user._id, ...activity });
    }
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

