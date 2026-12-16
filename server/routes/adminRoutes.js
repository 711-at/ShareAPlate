const express = require('express');
const {
  getAdminStats,
  getAllUsers,
  updateUserByAdmin,
  deleteUserByAdmin,
  getAllDonationsAdmin,
  getAllRequestsAdmin,
} = require('../controllers/adminController');
const { deleteDonation } = require('../controllers/donationController');
const { updateRequestStatus } = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUserByAdmin);
router.delete('/users/:id', deleteUserByAdmin);
router.get('/donations', getAllDonationsAdmin);
router.delete('/donations/:id', deleteDonation);
router.get('/requests', getAllRequestsAdmin);
router.put('/requests/:id/status', updateRequestStatus);

module.exports = router;
