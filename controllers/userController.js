import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import Org from '../models/org.js';

const JWT_SECRET = process.env.JWT_SECRET || 'whisperwall_default_secret';

// ✅ Join an org and get a token immediately
export const joinOrg = async (req, res) => {
  try {
    const { name, email, password, joinCode } = req.body;

    if (!name || !email || !password || !joinCode) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Find the org by join code
    const org = await Org.findOne({ joinCode });
    if (!org) {
      return res.status(404).json({ message: 'Invalid join code' });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      orgId: org._id,
      role: 'member'
    });

    // ✅ Generate token with orgId
const token = jwt.sign(
  { userId: user._id.toString(), orgId: org._id.toString(), role: user.role, name: user.name },
  JWT_SECRET,
  { expiresIn: '365d' }
);


    // ✅ Send token so user can fetch & post immediately
    res.status(201).json({
      message: 'Joined organization successfully',
      token,
      user
    });

  } catch (err) {
    console.error('Join org error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
