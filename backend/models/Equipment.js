const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    type: {
        type: String, // e.g., 'racket', 'shoe'
        required: true
    },
    totalStock: {
        type: Number,
        required: true,
        default: 0
    },
    price: {
        type: Number,
        required: true, // Rental price per booking/hour
        default: 5
    }
}, { timestamps: true });

module.exports = mongoose.model('Equipment', equipmentSchema);
