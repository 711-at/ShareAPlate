const User = require('../models/User');
const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const ActivityLog = require('../models/ActivityLog');
const { syncExpiredDonations, logActivity } = require('../utils/activityHelpers');

/**
 * @desc    Get current user's profile
 * @route   GET /api/users/profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current user's profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone, location, organizationName, currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (fullName !== undefined) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full name must be at least 2 characters.',
        });
      }
      user.fullName = fullName.trim();
    }

    if (phone !== undefined) user.phone = phone.trim();
    if (location !== undefined) user.location = location.trim();
    if (organizationName !== undefined) user.organizationName = organizationName.trim();

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password is required to set a new password.',
        });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.',
        });
      }
      user.password = newPassword;
    }

    await user.save();

    await logActivity({
      user: user._id,
      action: 'PROFILE_UPDATED',
      message: `${user.fullName} updated their profile details.`,
      targetType: 'User',
      targetId: user._id,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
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
 * @desc    Get personalized dashboard stats and recent activities
 * @route   GET /api/users/dashboard
 * @access  Private
 */
const getDashboardSummary = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const userId = req.user._id;
    const role = req.user.role;

    let stats = {
      totalDonations: 0,
      activeDonations: 0,
      pendingRequests: 0,
      completedRequests: 0,
      mealsShared: 0,
    };

    if (role === 'donor') {
      const [
        totalDonations,
        activeDonations,
        pendingRequests,
        completedRequests,
        completedDonationAgg,
      ] = await Promise.all([
        FoodDonation.countDocuments({ donor: userId }),
        FoodDonation.countDocuments({ donor: userId, status: { $in: ['Available', 'Reserved'] } }),
        FoodRequest.countDocuments({ donor: userId, status: 'Pending' }),
        FoodRequest.countDocuments({ donor: userId, status: 'Completed' }),
        FoodDonation.aggregate([
          { $match: { donor: userId, status: 'Completed' } },
          { $group: { _id: null, totalServings: { $sum: '$servings' } } },
        ]),
      ]);

      stats = {
        totalDonations,
        activeDonations,
        pendingRequests,
        completedRequests,
        mealsShared: completedDonationAgg[0]?.totalServings || 0,
      };
    } else if (role === 'receiver') {
      const [
        totalAvailableDonations,
        totalMyRequests,
        pendingRequests,
        completedRequests,
        completedRequestAgg,
      ] = await Promise.all([
        FoodDonation.countDocuments({ status: 'Available' }),
        FoodRequest.countDocuments({ receiver: userId }),
        FoodRequest.countDocuments({ receiver: userId, status: { $in: ['Pending', 'Accepted'] } }),
        FoodRequest.countDocuments({ receiver: userId, status: 'Completed' }),
        FoodRequest.aggregate([
          { $match: { receiver: userId, status: 'Completed' } },
          { $group: { _id: null, totalServings: { $sum: '$requestedServings' } } },
        ]),
      ]);

      stats = {
        totalDonations: totalMyRequests,
        activeDonations: totalAvailableDonations,
        pendingRequests,
        completedRequests,
        mealsShared: completedRequestAgg[0]?.totalServings || 0,
      };
    } else {
      // Admin dashboard overview
      const [
        totalDonations,
        activeDonations,
        pendingRequests,
        completedRequests,
        completedAgg,
      ] = await Promise.all([
        FoodDonation.countDocuments(),
        FoodDonation.countDocuments({ status: { $in: ['Available', 'Reserved'] } }),
        FoodRequest.countDocuments({ status: 'Pending' }),
        FoodRequest.countDocuments({ status: 'Completed' }),
        FoodDonation.aggregate([
          { $match: { status: 'Completed' } },
          { $group: { _id: null, totalServings: { $sum: '$servings' } } },
        ]),
      ]);

      stats = {
        totalDonations,
        activeDonations,
        pendingRequests,
        completedRequests,
        mealsShared: completedAgg[0]?.totalServings || 0,
      };
    }

    const activityFilter = role === 'admin' ? {} : { user: userId };
    const recentActivities = await ActivityLog.find(activityFilter)
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('user', 'fullName role');

    res.status(200).json({
      success: true,
      stats,
      recentActivities,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, getDashboardSummary };
