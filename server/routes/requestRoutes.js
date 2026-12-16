const express = require('express');
const {
  createRequest,
  getMyRequests,
  getIncomingRequests,
  getDonationRequests,
  updateRequestStatus,
  cancelRequest,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', authorize('receiver'), createRequest);
router.get('/my', authorize('receiver', 'admin'), getMyRequests);
router.get('/incoming', authorize('donor', 'admin'), getIncomingRequests);
router.get('/donation/:donationId', authorize('donor', 'admin'), getDonationRequests);
router.put('/:id/status', authorize('donor', 'admin'), updateRequestStatus);
router.put('/:id/cancel', authorize('receiver', 'admin'), cancelRequest);

module.exports = router;
