const Court = require('../models/Court');
const { isDBConnected } = require('../config/db');

// In-memory mock data
let mockCourts = [
    { _id: 'court1', name: 'Indoor Court 1', type: 'indoor', basePrice: 15, isActive: true },
    { _id: 'court2', name: 'Indoor Court 2', type: 'indoor', basePrice: 15, isActive: true },
    { _id: 'court3', name: 'Outdoor Court 1', type: 'outdoor', basePrice: 10, isActive: true },
    { _id: 'court4', name: 'Outdoor Court 2', type: 'outdoor', basePrice: 10, isActive: true }
];

// @desc    Get all courts
// @route   GET /api/courts
// @access  Public
const getCourts = async (req, res) => {
    try {
        if (isDBConnected()) {
            const courts = await Court.find({});
            res.json(courts);
        } else {
            res.json(mockCourts);
        }
    } catch (error) {
        res.json(mockCourts);
    }
};

// @desc    Create court
// @route   POST /api/courts
// @access  Admin
const createCourt = async (req, res) => {
    const { name, type, basePrice } = req.body;

    try {
        if (isDBConnected()) {
            const court = new Court({ name, type, basePrice });
            const createdCourt = await court.save();
            res.status(201).json(createdCourt);
        } else {
            const newCourt = {
                _id: 'court' + Date.now(),
                name,
                type: type || 'indoor',
                basePrice: basePrice || 10,
                isActive: true
            };
            mockCourts.push(newCourt);
            res.status(201).json(newCourt);
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update court
// @route   PUT /api/courts/:id
// @access  Admin
const updateCourt = async (req, res) => {
    try {
        if (isDBConnected()) {
            const court = await Court.findById(req.params.id);
            if (court) {
                court.name = req.body.name || court.name;
                court.type = req.body.type || court.type;
                court.basePrice = req.body.basePrice !== undefined ? req.body.basePrice : court.basePrice;
                court.isActive = req.body.isActive !== undefined ? req.body.isActive : court.isActive;
                const updatedCourt = await court.save();
                res.json(updatedCourt);
            } else {
                res.status(404).json({ message: 'Court not found' });
            }
        } else {
            const idx = mockCourts.findIndex(c => c._id === req.params.id);
            if (idx >= 0) {
                mockCourts[idx] = { ...mockCourts[idx], ...req.body };
                res.json(mockCourts[idx]);
            } else {
                res.status(404).json({ message: 'Court not found' });
            }
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getCourts, createCourt, updateCourt };
