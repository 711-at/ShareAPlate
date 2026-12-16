const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const User = require('../models/User');
const { syncExpiredDonations } = require('../utils/activityHelpers');

/**
 * @desc    Get public landing page statistics & featured donations
 * @route   GET /api/public/stats
 * @access  Public
 */
const getLandingStats = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const [
      totalDonations,
      registeredUsers,
      successfulRequests,
      completedServingsAgg,
      availableServingsAgg,
      featuredDonations,
      sampleCount,
    ] = await Promise.all([
      FoodDonation.countDocuments({ status: { $ne: 'Cancelled' } }),
      User.countDocuments({ isActive: true }),
      FoodRequest.countDocuments({ status: 'Completed' }),
      FoodDonation.aggregate([
        { $match: { status: 'Completed' } },
        { $group: { _id: null, total: { $sum: '$servings' } } },
      ]),
      FoodDonation.aggregate([
        { $match: { status: { $in: ['Available', 'Reserved'] } } },
        { $group: { _id: null, total: { $sum: '$servings' } } },
      ]),
      FoodDonation.find({ status: 'Available' })
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('donor', 'fullName organizationName location'),
      FoodDonation.countDocuments({ isSampleData: true }),
    ]);

    const mealsShared =
      (completedServingsAgg[0]?.total || 0) + (availableServingsAgg[0]?.total || 0);

    res.status(200).json({
      success: true,
      stats: {
        totalDonations,
        mealsShared,
        registeredUsers,
        successfulRequests,
        hasSampleData: sampleCount > 0,
      },
      featuredDonations,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLandingStats };
