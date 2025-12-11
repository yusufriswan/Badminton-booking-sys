const Coach = require('../models/Coach');
const { isDBConnected } = require('../config/db');

let mockCoaches = [
    { _id: 'coach1', name: 'Coach John', hourlyRate: 25, isActive: true },
    { _id: 'coach2', name: 'Coach Sarah', hourlyRate: 30, isActive: true },
    { _id: 'coach3', name: 'Coach Mike', hourlyRate: 20, isActive: true }
];

const getCoaches = async (req, res) => {
    try {
        if (isDBConnected()) {
            const coaches = await Coach.find({});
            res.json(coaches);
        } else {
            res.json(mockCoaches);
        }
    } catch (error) {
        res.json(mockCoaches);
    }
};

const createCoach = async (req, res) => {
    const { name, hourlyRate } = req.body;
    try {
        if (isDBConnected()) {
            const coach = new Coach({ name, hourlyRate });
            const created = await coach.save();
            res.status(201).json(created);
        } else {
            const newCoach = { _id: 'coach' + Date.now(), name, hourlyRate: hourlyRate || 20, isActive: true };
            mockCoaches.push(newCoach);
            res.status(201).json(newCoach);
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updateCoach = async (req, res) => {
    try {
        if (isDBConnected()) {
            const coach = await Coach.findById(req.params.id);
            if (coach) {
                coach.name = req.body.name || coach.name;
                coach.hourlyRate = req.body.hourlyRate !== undefined ? req.body.hourlyRate : coach.hourlyRate;
                coach.isActive = req.body.isActive !== undefined ? req.body.isActive : coach.isActive;
                const updated = await coach.save();
                res.json(updated);
            } else {
                res.status(404).json({ message: 'Coach not found' });
            }
        } else {
            const idx = mockCoaches.findIndex(c => c._id === req.params.id);
            if (idx >= 0) {
                mockCoaches[idx] = { ...mockCoaches[idx], ...req.body };
                res.json(mockCoaches[idx]);
            } else {
                res.status(404).json({ message: 'Coach not found' });
            }
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getCoaches, createCoach, updateCoach, mockCoaches };
