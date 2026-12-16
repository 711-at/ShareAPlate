const mongoose = require('mongoose');

const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Packaged Food',
  'Bakery & Bread',
  'Fruits & Vegetables',
  'Dairy & Beverages',
  'Grains & Staples',
  'Other',
];

const DONATION_STATUSES = ['Available', 'Reserved', 'Completed', 'Expired', 'Cancelled'];

const foodDonationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Donor reference is required'],
      index: true,
    },
    foodName: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
      minlength: [2, 'Food name must be at least 2 characters'],
      maxlength: [120, 'Food name cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Food category is required'],
      enum: {
        values: FOOD_CATEGORIES,
        message: 'Invalid food category selected',
      },
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Food description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    image: {
      type: String,
      default: '',
    },
    quantity: {
      type: String,
      required: [true, 'Quantity is required'],
      trim: true,
      maxlength: [80, 'Quantity description cannot exceed 80 characters'],
    },
    servings: {
      type: Number,
      required: [true, 'Number of people served is required'],
      min: [1, 'Number of people served must be at least 1'],
      max: [5000, 'Number of people served cannot exceed 5000'],
    },
    preparationDate: {
      type: Date,
      required: [true, 'Food preparation date is required'],
    },
    expiryDate: {
      type: Date,
      required: [true, 'Expiry / Best before date is required'],
      validate: {
        validator: function (value) {
          if (!this.preparationDate || !value) return true;
          return new Date(value) > new Date(this.preparationDate);
        },
        message: 'Expiry date must be later than the preparation date',
      },
    },
    pickupAddress: {
      type: String,
      required: [true, 'Pickup address is required'],
      trim: true,
      maxlength: [250, 'Pickup address cannot exceed 250 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [100, 'City cannot exceed 100 characters'],
      index: true,
    },
    contactInfo: {
      type: String,
      required: [true, 'Contact information is required'],
      trim: true,
      maxlength: [120, 'Contact information cannot exceed 120 characters'],
    },
    pickupInstructions: {
      type: String,
      trim: true,
      maxlength: [500, 'Pickup instructions cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: DONATION_STATUSES,
        message: 'Invalid donation status',
      },
      default: 'Available',
      index: true,
    },
    isSampleData: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

foodDonationSchema.index({ status: 1, expiryDate: 1 });
foodDonationSchema.index({ city: 1, category: 1 });
foodDonationSchema.index({ donor: 1, createdAt: -1 });
foodDonationSchema.index({ foodName: 'text', description: 'text', city: 'text' });

foodDonationSchema.virtual('isExpired').get(function () {
  return this.expiryDate ? new Date() >= new Date(this.expiryDate) : false;
});

module.exports = mongoose.model('FoodDonation', foodDonationSchema);
module.exports.FOOD_CATEGORIES = FOOD_CATEGORIES;
module.exports.DONATION_STATUSES = DONATION_STATUSES;
