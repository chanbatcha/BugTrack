import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}

export async function register(req, res) {
  try {
    const { name, email, password, confirmPassword, role } = req.body;
    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'Name, email, password and confirm password are required' });
    }
    if (password !== confirmPassword) return res.status(400).json({ message: 'Passwords do not match' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (role && !['Admin', 'Developer', 'Tester'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    if (await User.findOne({ email: email.toLowerCase().trim() })) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password, role: role || 'Tester' });
    res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors)[0].message });
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Unable to register account' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ token: signToken(user._id), user: publicUser(user) });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Unable to log in' });
  }
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function getUsers(req, res) {
  try {
    const users = await User.find({ role: { $in: ['Admin', 'Developer'] } })
      .select('name email role')
      .sort({ name: 1 });
    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Unable to fetch users' });
  }
}
