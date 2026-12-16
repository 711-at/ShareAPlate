const fs = require('fs');
const path = require('path');
const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const { syncExpiredDonations, logActivity } = require('../utils/activityHelpers');

/**
 * Safely deletes a local file inside /uploads if it exists.
 */
const removeLocalUploadIfExists = (imagePath) => {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  // Never delete seeded sample images inside /uploads/samples/
  if (imagePath.startsWith('/uploads/samples/')) return;
  const fullPath = path.join(__dirname, '..', imagePath.replace(/^\//, ''));
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) console.warn('Could not delete old upload:', err.message);
    });
  }
};

/**
 * @desc    Create a new food donation
 * @route   POST /api/donations
 * @access  Private (Donor, Admin)
 */
const createDonation = async (req, res, next) => {
  try {
    const {
      foodName,
      category,
      description,
      quantity,
      servings,
      preparationDate,
      expiryDate,
      pickupAddress,
      city,
      contactInfo,
      pickupInstructions,
      imageUrl,
    } = req.body;

    if (
      !foodName ||
      !category ||
      !description ||
      !quantity ||
      !servings ||
      !preparationDate ||
      !expiryDate ||
      !pickupAddress ||
      !city ||
      !contactInfo
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required food donation fields.',
      });
    }

    const parsedServings = Number(servings);
    if (Number.isNaN(parsedServings) || parsedServings < 1) {
      return res.status(400).json({
        success: false,
        message: 'Number of people served must be at least 1.',
      });
    }

    const prepDate = new Date(preparationDate);
    const expDate = new Date(expiryDate);
    const now = new Date();

    if (Number.isNaN(prepDate.getTime()) || Number.isNaN(expDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid preparation and expiry dates.',
      });
    }

    if (expDate <= prepDate) {
      return res.status(400).json({
        success: false,
        message: 'Expiry / Best Before date must be later than the preparation date.',
      });
    }

    if (expDate <= now) {
      return res.status(400).json({
        success: false,
        message: 'Food safety check failed: Expiry date must be in the future.',
      });
    }

    const imagePath = req.file
      ? `/uploads/${req.file.filename}`
      : imageUrl && imageUrl.trim()
      ? imageUrl.trim()
      : '';

    const donation = await FoodDonation.create({
      donor: req.user._id,
      foodName: foodName.trim(),
      category,
      description: description.trim(),
      image: imagePath,
      quantity: quantity.trim(),
      servings: parsedServings,
      preparationDate: prepDate,
      expiryDate: expDate,
      pickupAddress: pickupAddress.trim(),
      city: city.trim(),
      contactInfo: contactInfo.trim(),
      pickupInstructions: pickupInstructions ? pickupInstructions.trim() : '',
      status: 'Available',
      isSampleData: false,
    });

    const populated = await FoodDonation.findById(donation._id).populate(
      'donor',
      'fullName email phone location organizationName'
    );

    await logActivity({
      user: req.user._id,
      action: 'DONATION_CREATED',
      message: `Added food donation "${donation.foodName}" (${donation.servings} servings) in ${donation.city}.`,
      targetType: 'FoodDonation',
      targetId: donation._id,
    });

    res.status(201).json({
      success: true,
      message: 'Food donation published successfully!',
      donation: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all food donations with search, filters, and sorting
 * @route   GET /api/donations
 * @access  Public
 */
const getAllDonations = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const {
      search = '',
      category = 'All',
      city = 'All',
      status = 'Available',
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { foodName: regex },
        { description: regex },
        { city: regex },
        { pickupAddress: regex },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (city && city !== 'All') {
      query.city = new RegExp(`^${city.trim()}$`, 'i');
    }

    if (status && status !== 'All') {
      query.status = status;
    } else {
      query.status = { $ne: 'Cancelled' };
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'expiringSoon') {
      sortOption = { expiryDate: 1 };
    } else if (sort === 'servingsHigh') {
      sortOption = { servings: -1 };
    } else if (sort === 'servingsLow') {
      sortOption = { servings: 1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [donations, total, distinctCities] = await Promise.all([
      FoodDonation.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .populate('donor', 'fullName phone location organizationName'),
      FoodDonation.countDocuments(query),
      FoodDonation.distinct('city', { status: { $ne: 'Cancelled' } }),
    ]);

    res.status(200).json({
      success: true,
      count: donations.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      cities: distinctCities.filter(Boolean).sort(),
      donations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single food donation details by ID
 * @route   GET /api/donations/:id
 * @access  Public
 */
const getDonationById = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const donation = await FoodDonation.findById(req.params.id).populate(
      'donor',
      'fullName email phone location organizationName createdAt'
    );

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Food donation not found.',
      });
    }

    res.status(200).json({
      success: true,
      donation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all donations created by the logged-in donor
 * @route   GET /api/donations/my
 * @access  Private (Donor, Admin)
 */
const getMyDonations = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const donations = await FoodDonation.find({ donor: req.user._id })
      .sort({ createdAt: -1 })
      .populate('donor', 'fullName phone location organizationName');

    const donationIds = donations.map((d) => d._id);
    const requestStats = await FoodRequest.aggregate([
      { $match: { donation: { $in: donationIds } } },
      {
        $group: {
          _id: '$donation',
          totalRequests: { $sum: 1 },
          pendingRequests: {
            $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
          },
          acceptedRequests: {
            $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = new Map();
    requestStats.forEach((item) => {
      statsMap.set(item._id.toString(), {
        totalRequests: item.totalRequests,
        pendingRequests: item.pendingRequests,
        acceptedRequests: item.acceptedRequests,
      });
    });

    const enrichedDonations = donations.map((d) => {
      const counts = statsMap.get(d._id.toString()) || {
        totalRequests: 0,
        pendingRequests: 0,
        acceptedRequests: 0,
      };
      return {
        ...d.toObject(),
        requestCounts: counts,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedDonations.length,
      donations: enrichedDonations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a food donation
 * @route   PUT /api/donations/:id
 * @access  Private (Donor owner or Admin)
 */
const updateDonation = async (req, res, next) => {
  try {
    const donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Food donation not found.',
      });
    }

    const isOwner = donation.donor.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this donation.',
      });
    }

    const {
      foodName,
      category,
      description,
      quantity,
      servings,
      preparationDate,
      expiryDate,
      pickupAddress,
      city,
      contactInfo,
      pickupInstructions,
      status,
      imageUrl,
    } = req.body;

    const nextPrepDate = preparationDate ? new Date(preparationDate) : donation.preparationDate;
    const nextExpDate = expiryDate ? new Date(expiryDate) : donation.expiryDate;

    if (Number.isNaN(nextPrepDate.getTime()) || Number.isNaN(nextExpDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid preparation or expiry date provided.',
      });
    }

    if (nextExpDate <= nextPrepDate) {
      return res.status(400).json({
        success: false,
        message: 'Expiry date must be later than preparation date.',
      });
    }

    if (servings !== undefined) {
      const parsedServings = Number(servings);
      if (Number.isNaN(parsedServings) || parsedServings < 1) {
        return res.status(400).json({
          success: false,
          message: 'Number of people served must be at least 1.',
        });
      }
      donation.servings = parsedServings;
    }

    if (foodName !== undefined) donation.foodName = foodName.trim();
    if (category !== undefined) donation.category = category;
    if (description !== undefined) donation.description = description.trim();
    if (quantity !== undefined) donation.quantity = quantity.trim();
    donation.preparationDate = nextPrepDate;
    donation.expiryDate = nextExpDate;
    if (pickupAddress !== undefined) donation.pickupAddress = pickupAddress.trim();
    if (city !== undefined) donation.city = city.trim();
    if (contactInfo !== undefined) donation.contactInfo = contactInfo.trim();
    if (pickupInstructions !== undefined) donation.pickupInstructions = pickupInstructions.trim();

    if (req.file) {
      removeLocalUploadIfExists(donation.image);
      donation.image = `/uploads/${req.file.filename}`;
    } else if (imageUrl !== undefined && imageUrl.trim()) {
      donation.image = imageUrl.trim();
    }

    // Recompute expiry status automatically if expiry changed
    if (nextExpDate <= new Date()) {
      donation.status = 'Expired';
    } else if (status && ['Available', 'Reserved', 'Completed', 'Cancelled'].includes(status)) {
      donation.status = status;
    } else if (donation.status === 'Expired' && nextExpDate > new Date()) {
      donation.status = 'Available';
    }

    await donation.save();

    const populated = await FoodDonation.findById(donation._id).populate(
      'donor',
      'fullName email phone location organizationName'
    );

    await logActivity({
      user: req.user._id,
      action: 'DONATION_UPDATED',
      message: `Updated food donation "${donation.foodName}".`,
      targetType: 'FoodDonation',
      targetId: donation._id,
    });

    res.status(200).json({
      success: true,
      message: 'Food donation updated successfully.',
      donation: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a food donation and its linked requests
 * @route   DELETE /api/donations/:id
 * @access  Private (Donor owner or Admin)
 */
const deleteDonation = async (req, res, next) => {
  try {
    const donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Food donation not found.',
      });
    }

    const isOwner = donation.donor.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this donation.',
      });
    }

    removeLocalUploadIfExists(donation.image);
    await FoodRequest.deleteMany({ donation: donation._id });
    await donation.deleteOne();

    await logActivity({
      user: req.user._id,
      action: 'DONATION_DELETED',
      message: `Deleted food donation "${donation.foodName}".`,
      targetType: 'FoodDonation',
      targetId: donation._id,
    });

    res.status(200).json({
      success: true,
      message: 'Food donation and associated requests deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDonation,
  getAllDonations,
  getDonationById,
  getMyDonations,
  updateDonation,
  deleteDonation,
};
