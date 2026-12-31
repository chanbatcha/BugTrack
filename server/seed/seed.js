import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Bug from '../models/Bug.js';

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const password = await bcrypt.hash('Password123!', 12);
    const usersData = [
      { name: 'Admin User', email: 'admin@bugtrack.com', password, role: 'Admin' },
      { name: 'Alex Developer', email: 'alex@bugtrack.com', password, role: 'Developer' },
      { name: 'Sam Developer', email: 'sam@bugtrack.com', password, role: 'Developer' },
      { name: 'Taylor Tester', email: 'taylor@bugtrack.com', password, role: 'Tester' },
      { name: 'Jordan Tester', email: 'jordan@bugtrack.com', password, role: 'Tester' }
    ];

    for (const data of usersData) {
      await User.updateOne({ email: data.email }, { $setOnInsert: data }, { upsert: true });
    }

    const users = await User.find({ email: { $in: usersData.map((item) => item.email) } });
    const byEmail = Object.fromEntries(users.map((user) => [user.email, user]));
    if (await Bug.countDocuments() === 0) {
      await Bug.insertMany([
        { title: 'Login button does not respond', description: 'The sign-in button stays disabled after valid credentials are entered.', priority: 'High', status: 'Open', category: 'Authentication', assignedTo: byEmail['alex@bugtrack.com']._id, reportedBy: byEmail['taylor@bugtrack.com']._id, dueDate: new Date(Date.now() + 3 * 86400000) },
        { title: 'Dashboard chart overlaps card', description: 'The status chart overlaps the following card at tablet widths.', priority: 'Medium', status: 'In Progress', category: 'UI', assignedTo: byEmail['sam@bugtrack.com']._id, reportedBy: byEmail['jordan@bugtrack.com']._id, dueDate: new Date(Date.now() + 5 * 86400000) },
        { title: 'API timeout after large search', description: 'Search requests exceed the timeout when more than 1000 bugs are present.', priority: 'Critical', status: 'Open', category: 'Performance', assignedTo: byEmail['alex@bugtrack.com']._id, reportedBy: byEmail['admin@bugtrack.com']._id, dueDate: new Date(Date.now() + 2 * 86400000) },
        { title: 'Duplicate email validation missing', description: 'Registration must clearly reject duplicate email addresses.', priority: 'High', status: 'Resolved', category: 'Authentication', assignedTo: byEmail['alex@bugtrack.com']._id, reportedBy: byEmail['taylor@bugtrack.com']._id },
        { title: 'Mobile sidebar cannot be closed', description: 'The mobile sidebar remains open after choosing a navigation item.', priority: 'Medium', status: 'In Progress', category: 'UI', assignedTo: byEmail['sam@bugtrack.com']._id, reportedBy: byEmail['jordan@bugtrack.com']._id },
        { title: 'Due date is not shown', description: 'Bug details cards omit the due date even when it is assigned.', priority: 'Low', status: 'Closed', category: 'UI', assignedTo: byEmail['sam@bugtrack.com']._id, reportedBy: byEmail['taylor@bugtrack.com']._id },
        { title: 'Password reset email missing', description: 'No password reset email is sent after submitting the reset form.', priority: 'Critical', status: 'Open', category: 'Authentication', assignedTo: byEmail['alex@bugtrack.com']._id, reportedBy: byEmail['jordan@bugtrack.com']._id, dueDate: new Date(Date.now() + 1 * 86400000) },
        { title: 'Search filter ignores category', description: 'Combining category and text filters does not narrow the bug list.', priority: 'Medium', status: 'Resolved', category: 'Search', assignedTo: byEmail['sam@bugtrack.com']._id, reportedBy: byEmail['taylor@bugtrack.com']._id }
      ]);
    }
    console.log('Seed completed. Existing users and bugs were not duplicated.');
  } catch (error) {
    console.error('Seed failed:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
