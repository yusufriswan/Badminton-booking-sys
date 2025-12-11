const express = require('express');
const router = express.Router();
const { getCourts, createCourt, updateCourt } = require('../controllers/courtController');

router.route('/').get(getCourts).post(createCourt);
router.route('/:id').put(updateCourt);

module.exports = router;
