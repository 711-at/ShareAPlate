const express = require('express');
const { getLandingStats } = require('../controllers/publicController');

const router = express.Router();

router.get('/stats', getLandingStats);

module.exports = router;
