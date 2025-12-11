const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false
    },
    guestName: {
        type: String,
        required: false,
        default: 'Guest'
    },
    guestEmail: {
        type: String,
        required: false
    },
    guestPhone: {
        type: String,
        required: false
    },
    court: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Court',
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    startTime: {
        type: String,
        required: true
    },
    endTime: {
        type: String,
        required: true
    },
    equipment: [{
        item: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Equipment'
        },
        quantity: {
            type: Number,
            default: 1
        }
    }],
    coach: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coach',
        default: null
    },
    totalPrice: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['confirmed', 'cancelled'],
        default: 'confirmed'
    },
    breakdown: {
        type: Object
    }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
