const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { logActivity } = require('../utils/activityHelpers');

/**
 * @desc    Register a new user (Donor or Receiver)
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
      confirmPassword,
      role,
      location,
      organizationName,
    } = req.body;

    if (!fullName || !email || !phone || !password || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email, phone number, password, and location.',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and confirm password do not match.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // Security check: disallow creating admin accounts from public signup
    const requestedRole = (role || 'receiver').toLowerCase();
    if (requestedRole === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin accounts cannot be created through public registration.',
      });
    }

    if (!['donor', 'receiver'].includes(requestedRole)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role. Please select Donor or Receiver.',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password,
      role: requestedRole,
      location: location.trim(),
      organizationName: organizationName ? organizationName.trim() : '',
    });

    await logActivity({
      user: user._id,
      action: 'USER_REGISTERED',
      message: `${user.fullName} registered as a ${user.role} in ${user.location}.`,
      targetType: 'User',
      targetId: user._id,
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to ShareAPlate.',
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        location: user.location,
        organizationName: user.organizationName,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by an administrator.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: `Welcome back, ${user.fullName}!`,
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        location: user.location,
        organizationName: user.organizationName,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get currently logged-in user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
