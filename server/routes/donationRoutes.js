const express = require('express');
const {
  createDonation,
  getAllDonations,
  getDonationById,
  getMyDonations,
  updateDonation,
  deleteDonation,
} = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// Place '/my' before '/:id' so 'my' is not treated as an ObjectId
router.get('/my', protect, authorize('donor', 'admin'), getMyDonations);

router.get('/', getAllDonations);
router.get('/:id', getDonationById);

router.post('/', protect, authorize('donor', 'admin'), upload.single('image'), createDonation);
router.put('/:id', protect, authorize('donor', 'admin'), upload.single('image'), updateDonation);
router.delete('/:id', protect, authorize('donor', 'admin'), deleteDonation);

module.exports = router;
