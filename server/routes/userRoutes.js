const express = require('express');
const { getProfile, updateProfile, getDashboardSummary } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/dashboard', getDashboardSummary);

module.exports = router;
