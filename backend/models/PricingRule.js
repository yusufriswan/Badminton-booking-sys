const mongoose = require('mongoose');

const pricingRuleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    type: {
        type: String, // 'peak', 'weekend', 'holiday', 'indoor_premium'
        enum: ['peak', 'weekend', 'holiday', 'custom'],
        required: true
    },
    multiplier: {
        type: Number,
        default: 1
    },
    addAmount: {
        type: Number,
        default: 0
    },
    startTime: {
        type: String, // '18:00'
        default: null
    },
    endTime: {
        type: String, // '21:00'
        default: null
    },
    days: {
        type: [Number], // 0-6
        default: []
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = mongoose.model('PricingRule', pricingRuleSchema);
