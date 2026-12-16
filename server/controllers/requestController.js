const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const { syncExpiredDonations, logActivity } = require('../utils/activityHelpers');

/**
 * @desc    Submit a food request for an available donation
 * @route   POST /api/requests
 * @access  Private (Receiver)
 */
const createRequest = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const { donationId, requestedServings, message, pickupTime } = req.body;

    if (!donationId) {
      return res.status(400).json({
        success: false,
        message: 'Donation ID is required.',
      });
    }

    const donation = await FoodDonation.findById(donationId);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Food donation not found.',
      });
    }

    // Prevent requesting own donation
    if (donation.donor.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot request your own food donation.',
      });
    }

    // Food safety check: block expired food
    if (donation.status === 'Expired' || new Date(donation.expiryDate) <= new Date()) {
      if (donation.status !== 'Expired') {
        donation.status = 'Expired';
        await donation.save();
      }
      return res.status(400).json({
        success: false,
        message: 'This food donation has expired and cannot be requested.',
      });
    }

    if (donation.status !== 'Available') {
      return res.status(400).json({
        success: false,
        message: `This donation is currently "${donation.status}" and is not accepting new requests.`,
      });
    }

    const servingsNeeded = Number(requestedServings || donation.servings);
    if (Number.isNaN(servingsNeeded) || servingsNeeded < 1) {
      return res.status(400).json({
        success: false,
        message: 'Requested servings must be at least 1.',
      });
    }

    if (servingsNeeded > donation.servings) {
      return res.status(400).json({
        success: false,
        message: `Requested servings (${servingsNeeded}) cannot exceed available servings (${donation.servings}).`,
      });
    }

    // Prevent duplicate active request by the same receiver
    const existingActiveRequest = await FoodRequest.findOne({
      donation: donation._id,
      receiver: req.user._id,
      status: { $in: ['Pending', 'Accepted'] },
    });

    if (existingActiveRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active request for this food donation.',
      });
    }

    const foodRequest = await FoodRequest.create({
      donation: donation._id,
      receiver: req.user._id,
      donor: donation.donor,
      requestedServings: servingsNeeded,
      message: message ? message.trim() : '',
      pickupTime: pickupTime ? pickupTime.trim() : '',
      status: 'Pending',
      isSampleData: false,
    });

    const populated = await FoodRequest.findById(foodRequest._id)
      .populate('donation', 'foodName category image quantity servings city pickupAddress expiryDate status')
      .populate('donor', 'fullName phone email location organizationName')
      .populate('receiver', 'fullName phone email location organizationName');

    await logActivity({
      user: req.user._id,
      action: 'REQUEST_CREATED',
      message: `Requested ${servingsNeeded} servings of "${donation.foodName}".`,
      targetType: 'FoodRequest',
      targetId: foodRequest._id,
    });

    await logActivity({
      user: donation.donor,
      action: 'REQUEST_RECEIVED',
      message: `${req.user.fullName} requested "${donation.foodName}".`,
      targetType: 'FoodRequest',
      targetId: foodRequest._id,
    });

    res.status(201).json({
      success: true,
      message: 'Food request submitted successfully! The donor will review it shortly.',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all food requests submitted by the logged-in receiver
 * @route   GET /api/requests/my
 * @access  Private (Receiver, Admin)
 */
const getMyRequests = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const requests = await FoodRequest.find({ receiver: req.user._id })
      .sort({ createdAt: -1 })
      .populate(
        'donation',
        'foodName category image quantity servings city pickupAddress contactInfo pickupInstructions preparationDate expiryDate status'
      )
      .populate('donor', 'fullName phone email location organizationName');

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all incoming requests across all donations owned by logged-in donor
 * @route   GET /api/requests/incoming
 * @access  Private (Donor, Admin)
 */
const getIncomingRequests = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const requests = await FoodRequest.find({ donor: req.user._id })
      .sort({ createdAt: -1 })
      .populate('donation', 'foodName category image quantity servings city expiryDate status')
      .populate('receiver', 'fullName phone email location organizationName');

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all requests for a specific donation
 * @route   GET /api/requests/donation/:donationId
 * @access  Private (Donor owner or Admin)
 */
const getDonationRequests = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const donation = await FoodDonation.findById(req.params.donationId);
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
        message: 'Not authorized to view requests for this donation.',
      });
    }

    const requests = await FoodRequest.find({ donation: donation._id })
      .sort({ createdAt: -1 })
      .populate('receiver', 'fullName phone email location organizationName');

    res.status(200).json({
      success: true,
      count: requests.length,
      donation,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update request status (Accepted, Rejected, Completed)
 * @route   PUT /api/requests/:id/status
 * @access  Private (Donor owner or Admin)
 */
const updateRequestStatus = async (req, res, next) => {
  try {
    await syncExpiredDonations();

    const { status, donorNote } = req.body;
    const allowedTransitions = ['Accepted', 'Rejected', 'Completed'];

    if (!allowedTransitions.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Allowed values: Accepted, Rejected, Completed.',
      });
    }

    const foodRequest = await FoodRequest.findById(req.params.id);
    if (!foodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Food request not found.',
      });
    }

    const isOwner = foodRequest.donor.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to manage this request.',
      });
    }

    if (['Cancelled', 'Completed', 'Rejected'].includes(foodRequest.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot update a request that is already "${foodRequest.status}".`,
      });
    }

    const donation = await FoodDonation.findById(foodRequest.donation);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Associated food donation no longer exists.',
      });
    }

    if (status === 'Accepted') {
      if (donation.status === 'Expired' || new Date(donation.expiryDate) <= new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Cannot accept request because the food donation has expired.',
        });
      }
      if (donation.status === 'Completed' || donation.status === 'Cancelled') {
        return res.status(400).json({
          success: false,
          message: `Cannot accept request because donation is "${donation.status}".`,
        });
      }
      foodRequest.status = 'Accepted';
      donation.status = 'Reserved';
      await donation.save();
    } else if (status === 'Completed') {
      foodRequest.status = 'Completed';
      donation.status = 'Completed';
      await donation.save();

      // Auto-reject any remaining pending requests on the fulfilled donation
      await FoodRequest.updateMany(
        {
          donation: donation._id,
          _id: { $ne: foodRequest._id },
          status: 'Pending',
        },
        {
          $set: {
            status: 'Rejected',
            donorNote: 'This donation has already been fulfilled and completed.',
          },
        }
      );
    } else if (status === 'Rejected') {
      const wasAccepted = foodRequest.status === 'Accepted';
      foodRequest.status = 'Rejected';

      if (wasAccepted && donation.status === 'Reserved') {
        const otherAccepted = await FoodRequest.countDocuments({
          donation: donation._id,
          _id: { $ne: foodRequest._id },
          status: 'Accepted',
        });

        if (otherAccepted === 0 && new Date(donation.expiryDate) > new Date()) {
          donation.status = 'Available';
          await donation.save();
        }
      }
    }

    if (donorNote !== undefined) {
      foodRequest.donorNote = donorNote.trim();
    }

    await foodRequest.save();

    const updated = await FoodRequest.findById(foodRequest._id)
      .populate('donation', 'foodName category image quantity servings city expiryDate status')
      .populate('receiver', 'fullName phone email location organizationName')
      .populate('donor', 'fullName phone email location organizationName');

    await logActivity({
      user: req.user._id,
      action: `REQUEST_${status.toUpperCase()}`,
      message: `Marked request for "${donation.foodName}" as ${status}.`,
      targetType: 'FoodRequest',
      targetId: foodRequest._id,
    });

    await logActivity({
      user: foodRequest.receiver,
      action: `REQUEST_${status.toUpperCase()}`,
      message: `Your request for "${donation.foodName}" was ${status.toLowerCase()}.`,
      targetType: 'FoodRequest',
      targetId: foodRequest._id,
    });

    res.status(200).json({
      success: true,
      message: `Request marked as ${status}.`,
      request: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel own food request
 * @route   PUT /api/requests/:id/cancel
 * @access  Private (Receiver owner or Admin)
 */
const cancelRequest = async (req, res, next) => {
  try {
    const foodRequest = await FoodRequest.findById(req.params.id);

    if (!foodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Food request not found.',
      });
    }

    const isOwner = foodRequest.receiver.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this request.',
      });
    }

    if (!['Pending', 'Accepted'].includes(foodRequest.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a request with status "${foodRequest.status}".`,
      });
    }

    const wasAccepted = foodRequest.status === 'Accepted';
    foodRequest.status = 'Cancelled';
    await foodRequest.save();

    const donation = await FoodDonation.findById(foodRequest.donation);
    if (donation && wasAccepted && donation.status === 'Reserved') {
      const otherAccepted = await FoodRequest.countDocuments({
        donation: donation._id,
        _id: { $ne: foodRequest._id },
        status: 'Accepted',
      });
      if (otherAccepted === 0 && new Date(donation.expiryDate) > new Date()) {
        donation.status = 'Available';
        await donation.save();
      }
    }

    await logActivity({
      user: req.user._id,
      action: 'REQUEST_CANCELLED',
      message: `Cancelled food request${donation ? ` for "${donation.foodName}"` : ''}.`,
      targetType: 'FoodRequest',
      targetId: foodRequest._id,
    });

    res.status(200).json({
      success: true,
      message: 'Food request cancelled successfully.',
      request: foodRequest,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getIncomingRequests,
  getDonationRequests,
  updateRequestStatus,
  cancelRequest,
};
