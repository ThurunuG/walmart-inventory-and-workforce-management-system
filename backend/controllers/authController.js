import bcrypt from 'bcrypt';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

// User Login
const login = async (req, res) => {

  // Validate input
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    // Fetch user and password
    const user = await User.findOne({ email }).select('+password'); 
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user.userId, role: user.role, isAdmin: user.isAdmin },
      process.env.JWT_SECRET,
      { expiresIn: '2d' }
    );

    const { userId, name, username, role, jobRole, shift, isAdmin } = user;

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        userId,
        name,
        email,
        username,
        role,
        jobRole: jobRole || null,
        shift: shift || null,
        isAdmin
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

export { login };
