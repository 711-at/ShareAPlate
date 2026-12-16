const mongoose = require('mongoose');

const REQUEST_STATUSES = ['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'];

const foodRequestSchema = new mongoose.Schema(
  {
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodDonation',
      required: [true, 'Food donation reference is required'],
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Receiver reference is required'],
      index: true,
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Donor reference is required'],
      index: true,
    },
    requestedServings: {
      type: Number,
      required: [true, 'Requested servings is required'],
      min: [1, 'Requested servings must be at least 1'],
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: '',
    },
    pickupTime: {
      type: String,
      trim: true,
      maxlength: [100, 'Preferred pickup time cannot exceed 100 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: REQUEST_STATUSES,
        message: 'Invalid request status',
      },
      default: 'Pending',
      index: true,
    },
    donorNote: {
      type: String,
      trim: true,
      maxlength: [500, 'Donor note cannot exceed 500 characters'],
      default: '',
    },
    isSampleData: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

foodRequestSchema.index({ donation: 1, receiver: 1, status: 1 });
foodRequestSchema.index({ receiver: 1, createdAt: -1 });
foodRequestSchema.index({ donor: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('FoodRequest', foodRequestSchema);
module.exports.REQUEST_STATUSES = REQUEST_STATUSES;
