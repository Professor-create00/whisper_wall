import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Organization from '../models/Organization.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existing = await Organization.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newOrg = new Organization({
      name,
      email,
      password: hashedPassword,
      tenantId: uuidv4(),
    });

    await newOrg.save();
    res.status(201).json({ message: 'Organization registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const org = await Organization.findOne({ email });
    if (!org) return res.status(404).json({ message: 'Email not found' });

    const isMatch = await bcrypt.compare(password, org.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid password' });

    // ✅ Always give "admin" role for organization logins
    const token = jwt.sign(
      {
        orgId: org._id,
        tenantId: org.tenantId,
        role: "admin", // ✅ Set role
        name: org.name
      },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '7d' }
    );

    res.status(200).json({
      token,
      tenantId: org.tenantId,
      name: org.name,
      role: "admin" // ✅ Send role in response
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

export default router;
