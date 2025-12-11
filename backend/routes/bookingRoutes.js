const express = require('express');
const router = express.Router();
const { createBooking, getBookings, getQuote } = require('../controllers/bookingController');

router.route('/').post(createBooking).get(getBookings);
router.route('/quote').post(getQuote);

module.exports = router;
