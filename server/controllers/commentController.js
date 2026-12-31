import mongoose from 'mongoose';
import Bug from '../models/Bug.js';
import Comment from '../models/Comment.js';

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function getComments(req, res) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid bug ID' });

  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });

    const comments = await Comment.find({ bug: bug._id })
      .populate('author', 'name email role')
      .sort({ createdAt: 1 });
    res.json({ comments });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ message: 'Unable to fetch comments' });
  }
}

export async function postComment(req, res) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid bug ID' });

  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ message: 'Comment text is required' });

  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });

    const comment = await Comment.create({ bug: bug._id, author: req.user._id, text });
    const populated = await Comment.findById(comment._id).populate('author', 'name email role');
    res.status(201).json({ message: 'Comment posted successfully', comment: populated });
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors)[0].message });
    console.error('Post comment error:', error);
    res.status(500).json({ message: 'Unable to post comment' });
  }
}
