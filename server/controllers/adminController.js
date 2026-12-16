const User = require('../models/User');
const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const ActivityLog = require('../models/ActivityLog');
const { syncExpiredDonations, logActivity } = require('../utils/activityHelpers');

/**
 * @desc    Get comprehensive admin platform statistics and recent activity
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 */
const getAdminStats = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const [
      totalUsers,
      totalDonors,
      totalReceivers,
      activeUsers,
      totalDonations,
      availableDonations,
      reservedDonations,
      completedDonations,
      expiredDonations,
      totalRequests,
      pendingRequests,
      acceptedRequests,
      completedRequests,
      mealsSharedAgg,
      recentActivities,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'donor' }),
      User.countDocuments({ role: 'receiver' }),
      User.countDocuments({ isActive: true }),
      FoodDonation.countDocuments(),
      FoodDonation.countDocuments({ status: 'Available' }),
      FoodDonation.countDocuments({ status: 'Reserved' }),
      FoodDonation.countDocuments({ status: 'Completed' }),
      FoodDonation.countDocuments({ status: 'Expired' }),
      FoodRequest.countDocuments(),
      FoodRequest.countDocuments({ status: 'Pending' }),
      FoodRequest.countDocuments({ status: 'Accepted' }),
      FoodRequest.countDocuments({ status: 'Completed' }),
      FoodDonation.aggregate([
        { $match: { status: 'Completed' } },
        { $group: { _id: null, total: { $sum: '$servings' } } },
      ]),
      ActivityLog.find()
        .sort({ createdAt: -1 })
        .limit(15)
        .populate('user', 'fullName email role'),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalDonors,
        totalReceivers,
        activeUsers,
        totalDonations,
        availableDonations,
        reservedDonations,
        completedDonations,
        expiredDonations,
        totalRequests,
        pendingRequests,
        acceptedRequests,
        completedRequests,
        mealsShared: mealsSharedAgg[0]?.total || 0,
      },
      recentActivities,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all registered users (with optional search & role filter)
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { search = '', role = 'All' } = req.query;
    const query = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ fullName: regex }, { email: regex }, { location: regex }];
    }

    if (role && role !== 'All') {
      query.role = role.toLowerCase();
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Activate/suspend user or update user role
 * @route   PUT /api/admin/users/:id
 * @access  Private (Admin)
 */
const updateUserByAdmin = async (req, res, next) => {
  try {
    const { isActive, role } = req.body;
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      if (isActive === false || (role && role !== 'admin')) {
        return res.status(400).json({
          success: false,
          message: 'You cannot deactivate or demote your own admin account.',
        });
      }
    }

    if (typeof isActive === 'boolean') {
      user.isActive = isActive;
    }

    if (role && ['donor', 'receiver', 'admin'].includes(role)) {
      user.role = role;
    }

    await user.save();

    await logActivity({
      user: req.user._id,
      action: 'ADMIN_USER_UPDATED',
      message: `Admin updated user "${user.fullName}" (Active: ${user.isActive}, Role: ${user.role}).`,
      targetType: 'User',
      targetId: user._id,
    });

    res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user (and their donations/requests)
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin)
 */
const deleteUserByAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account.',
      });
    }

    await FoodDonation.deleteMany({ donor: user._id });
    await FoodRequest.deleteMany({ $or: [{ receiver: user._id }, { donor: user._id }] });
    await user.deleteOne();

    await logActivity({
      user: req.user._id,
      action: 'ADMIN_USER_DELETED',
      message: `Admin removed user "${user.fullName}" (${user.email}).`,
      targetType: 'User',
      targetId: user._id,
    });

    res.status(200).json({
      success: true,
      message: 'User and associated records deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all food donations for admin moderation
 * @route   GET /api/admin/donations
 * @access  Private (Admin)
 */
const getAllDonationsAdmin = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const { search = '', status = 'All' } = req.query;
    const query = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ foodName: regex }, { city: regex }, { category: regex }];
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    const donations = await FoodDonation.find(query)
      .sort({ createdAt: -1 })
      .populate('donor', 'fullName email phone location role');

    res.status(200).json({
      success: true,
      count: donations.length,
      donations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all food requests for admin monitoring
 * @route   GET /api/admin/requests
 * @access  Private (Admin)
 */
const getAllRequestsAdmin = async (req, res, next) => {
  try {
    const { status = 'All' } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    const requests = await FoodRequest.find(query)
      .sort({ createdAt: -1 })
      .populate('donation', 'foodName category city quantity servings status expiryDate')
      .populate('donor', 'fullName email location')
      .populate('receiver', 'fullName email phone location');

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  updateUserByAdmin,
  deleteUserByAdmin,
  getAllDonationsAdmin,
  getAllRequestsAdmin,
};
