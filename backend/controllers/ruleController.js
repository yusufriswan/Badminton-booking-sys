const PricingRule = require('../models/PricingRule');
const { isDBConnected } = require('../config/db');

let mockRules = [
    { _id: 'rule1', name: 'Peak Hours', type: 'peak', multiplier: 1.5, addAmount: 0, startTime: '18:00', endTime: '21:00', days: [], isActive: true }
];

const getRules = async (req, res) => {
    try {
        if (isDBConnected()) {
            const rules = await PricingRule.find({});
            res.json(rules);
        } else {
            res.json(mockRules);
        }
    } catch (error) {
        res.json(mockRules);
    }
};

const createRule = async (req, res) => {
    const { name, type, multiplier, addAmount, startTime, endTime, days } = req.body;
    try {
        if (isDBConnected()) {
            const rule = new PricingRule({ name, type, multiplier, addAmount, startTime, endTime, days });
            const created = await rule.save();
            res.status(201).json(created);
        } else {
            const newRule = {
                _id: 'rule' + Date.now(),
                name, type, multiplier: multiplier || 1, addAmount: addAmount || 0,
                startTime, endTime, days: days || [], isActive: true
            };
            mockRules.push(newRule);
            res.status(201).json(newRule);
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updateRule = async (req, res) => {
    try {
        if (isDBConnected()) {
            const rule = await PricingRule.findById(req.params.id);
            if (rule) {
                Object.assign(rule, req.body);
                const updated = await rule.save();
                res.json(updated);
            } else {
                res.status(404).json({ message: 'Rule not found' });
            }
        } else {
            const idx = mockRules.findIndex(r => r._id === req.params.id);
            if (idx >= 0) {
                mockRules[idx] = { ...mockRules[idx], ...req.body };
                res.json(mockRules[idx]);
            } else {
                res.status(404).json({ message: 'Rule not found' });
            }
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getRules, createRule, updateRule, mockRules };
