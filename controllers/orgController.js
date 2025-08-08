
import jwt from 'jsonwebtoken';
import Org from '../models/org.js';
import User from '../models/user.js';
import bcrypt from 'bcrypt';

// Helper function to generate short join code
const JWT_SECRET = process.env.JWT_SECRET || 'whisperwall_default_secret';
function generateJoinCode(orgName) {
  const prefix = orgName.replace(/\s+/g, '').substring(0, 3).toUpperCase(); // e.g., DPS
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();  // e.g., 9X4P
  return `${prefix}-${random}`; // DPS-9X4P
}





export const registerOrg = async (req, res) => {
  try {
    const { orgName, email, password } = req.body;

    if (!orgName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // ✅ Check for existing org
    const existing = await Org.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Organization already registered' });
    }

    // ✅ Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Generate join code
    const joinCode = generateJoinCode(orgName);

    // ✅ Create new org with join code
    const newOrg = await Org.create({
      orgName,
      email,
      password: hashedPassword,
      joinCode
    });

    // ✅ Create JWT token
    const token = jwt.sign(
      {
        orgId: newOrg._id,
        role: 'admin',
        name: newOrg.orgName
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // ✅ Print to console
    

    // ✅ Return token and org info
    res.status(201).json({
      message: 'Organization registered successfully',
      token,
      org: {
        id: newOrg._id,
        orgName: newOrg.orgName,
        email: newOrg.email,
        joinCode: newOrg.joinCode
      }
    });

  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


// Use environment variable or fallback default

export const loginOrg = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate inputs
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find organization by email
    const org = await Org.findOne({ email });
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    // Compare password with hashed password
    const isMatch = await bcrypt.compare(password, org.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { orgId: org._id, orgName: org.orgName },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Respond with token and org info
    res.status(200).json({
      message: 'Login successful',
      token,
      org: {
        id: org._id,
        orgName: org.orgName,
        email: org.email,
        joinCode: org.joinCode // show join code on login too
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};



export const getOrgInfo = async (req, res) => {
  try {
    if (!req.orgId) {
      return res.status(400).json({ message: "Organization ID missing from token" });
    }

    const org = await Org.findById(req.orgId).select("-password"); // exclude password
    if (!org) {
      return res.status(404).json({ message: "Organization not found" });
    }

    // Count total users linked to this org
    const userCount = await User.countDocuments({ org: req.orgId });

    // Return org info + user count
    res.json({
      orgName: org.orgName,
      email: org.email,
      joinCode: org.joinCode,
      type: org.type,
      totalUsers: userCount
    });
  } catch (err) {
    console.error("Error fetching org info:", err);
    res.status(500).json({ message: "Server error" });
  }
};
