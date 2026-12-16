const dotenv = require('dotenv');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const ActivityLog = require('../models/ActivityLog');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const addHours = (hours) => new Date(Date.now() + hours * 60 * 60 * 1000);
const subtractHours = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000);

const seedDatabase = async ({ skipIfNotEmpty = false } = {}) => {
  if (skipIfNotEmpty) {
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      return { seeded: false, message: 'Database already contains data.' };
    }
  }

  const demoPass = process.env.SEED_DEMO_PASSWORD || 'Demo@1234';

  // Clear previous sample data only (keeps real user records safe when re-seeding sample data)
  await FoodRequest.deleteMany({ isSampleData: true });
  await FoodDonation.deleteMany({ isSampleData: true });
  await User.deleteMany({ isSampleData: true });

  // Create demo users (Donor, Donor 2, Receiver, Admin)
  const [donorOne, donorTwo, receiverOne, adminUser] = await User.create([
    {
      fullName: 'GreenLeaf Community Kitchen',
      email: 'donor@shareaplate.demo',
      phone: '+91 98765 43210',
      password: demoPass,
      role: 'donor',
      location: 'Bengaluru',
      organizationName: 'GreenLeaf Catering & Kitchen',
      isSampleData: true,
    },
    {
      fullName: 'Aarav Mehta',
      email: 'bakery.donor@shareaplate.demo',
      phone: '+91 98201 55432',
      password: demoPass,
      role: 'donor',
      location: 'Mumbai',
      organizationName: 'Harvest Crust Bakery',
      isSampleData: true,
    },
    {
      fullName: 'HopeHands Welfare Trust',
      email: 'receiver@shareaplate.demo',
      phone: '+91 98111 22334',
      password: demoPass,
      role: 'receiver',
      location: 'Bengaluru',
      organizationName: 'HopeHands NGO',
      isSampleData: true,
    },
    {
      fullName: 'ShareAPlate Admin',
      email: 'admin@shareaplate.demo',
      phone: '+91 90000 11223',
      password: demoPass,
      role: 'admin',
      location: 'Bengaluru',
      organizationName: 'ShareAPlate Platform Team',
      isSampleData: true,
    },
  ]);

  // Create sample food donations
  const donations = await FoodDonation.create([
    {
      donor: donorOne._id,
      foodName: 'Fresh Vegetarian Thali Meal Boxes',
      category: 'Cooked Meals',
      description:
        'Freshly prepared nutritious vegetarian meals containing steamed basmati rice, mixed vegetable sabzi, dal tadka, and whole wheat rotis packed cleanly in food-grade kraft containers.',
      image: '/uploads/samples/sample-cooked-meals.svg',
      quantity: '25 meal boxes',
      servings: 25,
      preparationDate: subtractHours(2),
      expiryDate: addHours(10),
      pickupAddress: '42 Indiranagar 100 Feet Road, Near Metro Station',
      city: 'Bengaluru',
      contactInfo: '+91 98765 43210',
      pickupInstructions: 'Please arrive at the side service counter and mention ShareAPlate pickup.',
      status: 'Available',
      isSampleData: true,
    },
    {
      donor: donorTwo._id,
      foodName: 'Artisan Multigrain Bread & Croissants',
      category: 'Bakery & Bread',
      description:
        'Same-day baked sourdough loaves, multigrain sandwich rolls, and butter croissants from our evening batch. Hygienically bagged and ideal for shelters or community breakfasts.',
      image: '/uploads/samples/sample-bakery.svg',
      quantity: '18 bakery bags',
      servings: 30,
      preparationDate: subtractHours(3),
      expiryDate: addHours(28),
      pickupAddress: '14 Bandra West, Chapel Road',
      city: 'Mumbai',
      contactInfo: '+91 98201 55432',
      pickupInstructions: 'Available after 7:30 PM at the front bakery counter. Bring reusable crates if possible.',
      status: 'Available',
      isSampleData: true,
    },
    {
      donor: donorOne._id,
      foodName: 'Organic Seasonal Fruits & Vegetables Crate',
      category: 'Fruits & Vegetables',
      description:
        'Surplus farm-fresh produce including ripe tomatoes, apples, bananas, spinach bunches, and carrots sorted and washed for immediate kitchen use.',
      image: '/uploads/samples/sample-produce.svg',
      quantity: '14 kg assorted crate',
      servings: 40,
      preparationDate: subtractHours(5),
      expiryDate: addHours(48),
      pickupAddress: '88 Koramangala 4th Block, Community Hub',
      city: 'Bengaluru',
      contactInfo: '+91 98765 43210',
      pickupInstructions: 'Loading bay open until 9 PM. Volunteers available to assist.',
      status: 'Available',
      isSampleData: true,
    },
    {
      donor: donorTwo._id,
      foodName: 'Sealed Pantry Grains, Lentils & Oats Pack',
      category: 'Packaged Food',
      description:
        'Unopened factory-sealed dry staples: 1 kg rice pouches, yellow moong dal packets, rolled oats, and fortified cereal boxes with long shelf life.',
      image: '/uploads/samples/sample-packaged.svg',
      quantity: '20 sealed packs',
      servings: 50,
      preparationDate: subtractHours(24),
      expiryDate: addHours(240),
      pickupAddress: '210 Linking Road, Santacruz West',
      city: 'Mumbai',
      contactInfo: '+91 98201 55432',
      pickupInstructions: 'Contact warehouse desk 30 minutes prior to pickup.',
      status: 'Available',
      isSampleData: true,
    },
    {
      donor: donorOne._id,
      foodName: 'Community Lunch Pulao & Raita Trays',
      category: 'Cooked Meals',
      description:
        'Leftover untouched catering trays of vegetable pulao and cucumber raita kept hot in insulated food warmers.',
      image: '/uploads/samples/sample-cooked-meals.svg',
      quantity: '3 large catering trays',
      servings: 35,
      preparationDate: subtractHours(8),
      expiryDate: subtractHours(1),
      pickupAddress: '19 MG Road, Event Lawn',
      city: 'Bengaluru',
      contactInfo: '+91 98765 43210',
      pickupInstructions: 'Completed earlier distribution.',
      status: 'Completed',
      isSampleData: true,
    },
  ]);

  // Create sample food requests
  await FoodRequest.create([
    {
      donation: donations[4]._id,
      receiver: receiverOne._id,
      donor: donorOne._id,
      requestedServings: 35,
      message: 'Picking up for evening meal distribution at East Shelter.',
      pickupTime: '6:00 PM',
      status: 'Completed',
      donorNote: 'Handed over to HopeHands volunteer team.',
      isSampleData: true,
    },
    {
      donation: donations[0]._id,
      receiver: receiverOne._id,
      donor: donorOne._id,
      requestedServings: 15,
      message: 'Can pick up within 30 minutes for community night shelter.',
      pickupTime: '8:15 PM',
      status: 'Pending',
      isSampleData: true,
    },
  ]);

  await ActivityLog.create([
    {
      user: donorOne._id,
      action: 'DONATION_CREATED',
      message: 'Published sample donation "Fresh Vegetarian Thali Meal Boxes" (25 servings).',
      targetType: 'FoodDonation',
      targetId: donations[0]._id,
    },
    {
      user: receiverOne._id,
      action: 'REQUEST_COMPLETED',
      message: 'Completed pickup of "Community Lunch Pulao & Raita Trays" (35 servings).',
      targetType: 'FoodDonation',
      targetId: donations[4]._id,
    },
  ]);

  return {
    seeded: true,
    message: 'Sample demo data seeded successfully.',
  };
};

const seedIfEmpty = async () => {
  try {
    const result = await seedDatabase({ skipIfNotEmpty: true });
    if (result.seeded) {
      console.log(result.message);
    }
  } catch (err) {
    console.error('Seed check error:', err.message);
  }
};

// Allow standalone execution via `npm run seed`
if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const result = await seedDatabase({ skipIfNotEmpty: false });
      console.log(result.message);
      await mongoose.connection.close();
      process.exit(0);
    } catch (err) {
      console.error('Seeding failed:', err.message);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase, seedIfEmpty };
