import assert from 'node:assert/strict';
import test from 'node:test';
import Activity from '../models/Activity.js';
import Bug from '../models/Bug.js';
import User from '../models/User.js';
import { getBugActivities } from '../controllers/activityController.js';
import { createBug, updateBug } from '../controllers/bugController.js';
import bugRoutes from '../routes/bugRoutes.js';
import { protect } from '../middleware/authMiddleware.js';

const bugId = '0123456789abcdef01234567';
const actorId = '111111111111111111111111';
const previousAssigneeId = '222222222222222222222222';
const nextAssigneeId = '333333333333333333333333';

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(data) { this.data = data; return this; }
  };
}

function replace(target, key, value, context) {
  const original = target[key];
  target[key] = value;
  context.after(() => { target[key] = original; });
}

test('bug creation records an activity under the authenticated actor', async (context) => {
  const records = [];
  const createdBug = { _id: bugId };
  replace(Bug, 'create', async () => createdBug, context);
  replace(Bug, 'findById', () => ({ populate: async () => createdBug }), context);
  replace(Activity, 'create', async (entry) => { records.push(entry); }, context);

  const res = response();
  await createBug({
    body: { title: 'Login issue', description: 'Fails to sign in', actorId: 'untrusted-user-id' },
    user: { _id: actorId }
  }, res);

  assert.equal(res.statusCode, 201);
  assert.equal(records.length, 1);
  assert.equal(records[0].bug, bugId);
  assert.equal(records[0].user, actorId);
  assert.equal(records[0].actionType, 'bug_created');
});

test('status, priority, and reassignment changes are recorded after a successful save', async (context) => {
  const records = [];
  let saved = false;
  const bug = {
    _id: bugId,
    reportedBy: actorId,
    title: 'Login issue',
    description: 'Old description',
    category: 'General',
    status: 'Open',
    priority: 'Low',
    assignedTo: previousAssigneeId,
    async save() { saved = true; }
  };
  let lookupCount = 0;
  replace(Bug, 'findById', () => {
    lookupCount += 1;
    if (lookupCount === 1) return Promise.resolve(bug);
    return { populate: async () => bug };
  }, context);
  replace(User, 'findById', async () => ({ _id: nextAssigneeId, name: 'Alex Developer' }), context);
  replace(Activity, 'create', async (entry) => { records.push(entry); }, context);

  const res = response();
  await updateBug({
    params: { id: bugId },
    body: {
      title: 'Authentication issue',
      description: 'Login fails after password entry',
      category: 'Authentication',
      status: 'In Progress',
      priority: 'High',
      assignedTo: nextAssigneeId,
      actorId: 'untrusted-user-id'
    },
    user: { _id: actorId, role: 'Admin' }
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(saved, true);
  assert.deepEqual(records.map((entry) => entry.actionType), [
    'title_changed', 'description_changed', 'priority_changed', 'status_changed', 'category_changed', 'reassigned'
  ]);
  assert.ok(records.every((entry) => entry.user === actorId));
  assert.match(records[5].description, /Alex Developer/);
});

test('unchanged update values do not record activities', async (context) => {
  const records = [];
  const bug = {
    _id: bugId,
    reportedBy: actorId,
    title: 'Login issue',
    description: 'Login fails',
    category: 'Authentication',
    status: 'Open',
    priority: 'Low',
    assignedTo: nextAssigneeId,
    async save() {}
  };
  let lookupCount = 0;
  replace(Bug, 'findById', () => {
    lookupCount += 1;
    if (lookupCount === 1) return Promise.resolve(bug);
    return { populate: async () => bug };
  }, context);
  replace(User, 'findById', async () => ({ _id: nextAssigneeId, name: 'Alex Developer' }), context);
  replace(Activity, 'create', async (entry) => { records.push(entry); }, context);

  const res = response();
  await updateBug({
    params: { id: bugId },
    body: {
      title: '  Login issue  ',
      description: 'Login fails',
      category: ' Authentication ',
      status: 'Open',
      priority: 'Low',
      assignedTo: nextAssigneeId
    },
    user: { _id: actorId, role: 'Admin' }
  }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(records, []);
});

test('first assignment is recorded as assigned', async (context) => {
  const records = [];
  const bug = { _id: bugId, reportedBy: actorId, status: 'Open', priority: 'Low', assignedTo: null, async save() {} };
  let lookupCount = 0;
  replace(Bug, 'findById', () => {
    lookupCount += 1;
    if (lookupCount === 1) return Promise.resolve(bug);
    return { populate: async () => bug };
  }, context);
  replace(User, 'findById', async () => ({ _id: nextAssigneeId, name: 'Alex Developer' }), context);
  replace(Activity, 'create', async (entry) => { records.push(entry); }, context);

  const res = response();
  await updateBug({ params: { id: bugId }, body: { assignedTo: nextAssigneeId }, user: { _id: actorId, role: 'Admin' } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(records.length, 1);
  assert.equal(records[0].actionType, 'assigned');
});

test('removing an assigned developer records an unassignment', async (context) => {
  const records = [];
  const bug = { _id: bugId, reportedBy: actorId, assignedTo: nextAssigneeId, async save() {} };
  let lookupCount = 0;
  replace(Bug, 'findById', () => {
    lookupCount += 1;
    if (lookupCount === 1) return Promise.resolve(bug);
    return { populate: async () => bug };
  }, context);
  replace(Activity, 'create', async (entry) => { records.push(entry); }, context);

  const res = response();
  await updateBug({ params: { id: bugId }, body: { assignedTo: '' }, user: { _id: actorId, role: 'Admin' } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(records.length, 1);
  assert.equal(records[0].actionType, 'unassigned');
});

test('activity retrieval populates actor names and requests newest-first ordering', async (context) => {
  const records = [{ _id: 'activity-id', description: 'Status changed', user: { name: 'Alex' } }];
  let filter;
  let populated;
  let ordering;
  replace(Bug, 'findById', async () => ({ _id: bugId }), context);
  replace(Activity, 'find', (query) => {
    filter = query;
    return {
      populate(path, selection) { populated = [path, selection]; return this; },
      sort(value) { ordering = value; return Promise.resolve(records); }
    };
  }, context);

  const res = response();
  await getBugActivities({ params: { id: bugId } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(filter, { bug: bugId });
  assert.deepEqual(populated, ['user', 'name']);
  assert.deepEqual(ordering, { timestamp: -1 });
  assert.equal(res.data.activities, records);
});

test('activity route is behind protect and missing credentials return 401', (context) => {
  const protectionIndex = bugRoutes.stack.findIndex((layer) => layer.handle === protect);
  const activityIndex = bugRoutes.stack.findIndex((layer) => layer.route?.path === '/:id/activity');
  assert.ok(protectionIndex >= 0);
  assert.ok(activityIndex > protectionIndex);

  const res = response();
  let nextCalled = false;
  protect({ headers: {} }, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
});
