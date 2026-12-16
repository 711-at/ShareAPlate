const ActivityLog = require('../models/ActivityLog');
const FoodDonation = require('../models/FoodDonation');

/**
 * Records an activity entry for dashboards and platform monitoring.
 * Non-blocking: logs warning if writing fails so main business flow isn't broken.
 */
const logActivity = async ({ user, action, message, targetType = 'System', targetId = null }) => {
  try {
    if (!user) return;
    await ActivityLog.create({
      user,
      action,
      message,
      targetType,
      targetId: targetId || undefined,
    });
  } catch (err) {
    console.warn('ActivityLog write skipped:', err.message);
  }
};

/**
 * Marks any Available or Reserved food donations whose expiryDate has passed as 'Expired'.
 * Keeps food safety rules consistent across all listing and request endpoints.
 */
const syncExpiredDonations = async () => {
  const now = new Date();
  await FoodDonation.updateMany(
    {
      status: { $in: ['Available', 'Reserved'] },
      expiryDate: { $lte: now },
    },
    {
      $set: { status: 'Expired' },
    }
  );
};

module.exports = { logActivity, syncExpiredDonations };
