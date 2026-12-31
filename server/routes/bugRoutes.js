import express from 'express';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import { getBugActivities } from '../controllers/activityController.js';
import { getComments, postComment } from '../controllers/commentController.js';
import {
  createBug, deleteBug, getBug, getBugs, getMyTasks, getStats, updateBug
} from '../controllers/bugController.js';

const router = express.Router();
router.use(protect);

router.get('/stats', getStats);
router.get('/my-tasks', getMyTasks);
router.route('/')
  .get(getBugs)
  .post(createBug);
router.get('/:id/activity', getBugActivities);
router.route('/:id/comments')
  .get(getComments)
  .post(postComment);
router.route('/:id')
  .get(getBug)
  .put(updateBug)
  .delete(requireRole('Admin'), deleteBug);

export default router;
