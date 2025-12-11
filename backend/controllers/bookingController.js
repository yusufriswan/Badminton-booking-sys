const Booking = require('../models/Booking');
const { isDBConnected } = require('../config/db');

let mockBookings = [];

// Mock data references
const mockCourts = [
    { _id: 'court1', name: 'Indoor Court 1', type: 'indoor', basePrice: 15, isActive: true },
    { _id: 'court2', name: 'Indoor Court 2', type: 'indoor', basePrice: 15, isActive: true },
    { _id: 'court3', name: 'Outdoor Court 1', type: 'outdoor', basePrice: 10, isActive: true },
    { _id: 'court4', name: 'Outdoor Court 2', type: 'outdoor', basePrice: 10, isActive: true }
];

const mockCoaches = [
    { _id: 'coach1', name: 'Coach John', hourlyRate: 25, isActive: true },
    { _id: 'coach2', name: 'Coach Sarah', hourlyRate: 30, isActive: true },
    { _id: 'coach3', name: 'Coach Mike', hourlyRate: 20, isActive: true }
];

const mockEquipment = [
    { _id: 'eq1', name: 'Racket', type: 'racket', totalStock: 10, price: 5 },
    { _id: 'eq2', name: 'Shoes', type: 'shoe', totalStock: 8, price: 3 }
];

const calculateMockPrice = (data) => {
    const court = mockCourts.find(c => c._id === data.courtId);
    const coach = data.coachId ? mockCoaches.find(c => c._id === data.coachId) : null;

    const baseRate = court ? court.basePrice : 10;
    const duration = 1;

    let equipmentCost = 0;
    if (data.equipment && data.equipment.length > 0) {
        data.equipment.forEach(eq => {
            const item = mockEquipment.find(e => e._id === eq.item);
            if (item) equipmentCost += item.price * eq.quantity;
        });
    }

    const coachCost = coach ? coach.hourlyRate * duration : 0;
    const courtCost = baseRate * duration;

    return {
        totalPrice: courtCost + equipmentCost + coachCost,
        breakdown: {
            baseRate,
            duration,
            courtCost,
            equipmentCost,
            coachCost,
            activeRules: []
        }
    };
};

const createBooking = async (req, res) => {
    const { courtId, coachId, equipment, date, startTime, endTime, guestName, guestEmail, guestPhone } = req.body;

    try {
        if (isDBConnected()) {
            const { checkAvailability } = require('../services/availabilityService');
            const { calculatePrice } = require('../services/pricingService');

            const availability = await checkAvailability({ courtId, coachId, equipmentList: equipment, date, startTime, endTime });
            if (!availability.available) {
                return res.status(400).json({ message: availability.error });
            }

            const pricing = await calculatePrice({ courtId, coachId, equipmentList: equipment, date, startTime, endTime });

            const booking = new Booking({
                court: courtId, coach: coachId || null, equipment: equipment || [],
                date, startTime, endTime, guestName: guestName || 'Guest',
                guestEmail: guestEmail || '', guestPhone: guestPhone || '',
                totalPrice: pricing.totalPrice, breakdown: pricing.breakdown, status: 'confirmed'
            });

            const created = await booking.save();
            const populated = await Booking.findById(created._id).populate('court').populate('coach').populate('equipment.item');
            res.status(201).json(populated);
        } else {
            const court = mockCourts.find(c => c._id === courtId);
            const coach = coachId ? mockCoaches.find(c => c._id === coachId) : null;
            const pricing = calculateMockPrice({ courtId, coachId, equipment });

            const newBooking = {
                _id: 'booking' + Date.now(),
                court, coach, equipment: equipment || [],
                date, startTime, endTime,
                guestName: guestName || 'Guest', guestEmail: guestEmail || '', guestPhone: guestPhone || '',
                totalPrice: pricing.totalPrice, breakdown: pricing.breakdown, status: 'confirmed',
                createdAt: new Date().toISOString()
            };
            mockBookings.unshift(newBooking);
            res.status(201).json(newBooking);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

const getBookings = async (req, res) => {
    try {
        if (isDBConnected()) {
            const bookings = await Booking.find({}).populate('court').populate('coach').populate('equipment.item').sort({ createdAt: -1 });
            res.json(bookings);
        } else {
            res.json(mockBookings);
        }
    } catch (error) {
        res.json(mockBookings);
    }
};

const getQuote = async (req, res) => {
    const { courtId, coachId, equipment, date, startTime, endTime } = req.body;
    try {
        if (isDBConnected()) {
            const { calculatePrice } = require('../services/pricingService');
            const pricing = await calculatePrice({ courtId, coachId, equipmentList: equipment, date, startTime, endTime });
            res.json(pricing);
        } else {
            const pricing = calculateMockPrice({ courtId, coachId, equipment });
            res.json(pricing);
        }
    } catch (error) {
        const pricing = calculateMockPrice({ courtId, coachId, equipment });
        res.json(pricing);
    }
};

module.exports = { createBooking, getBookings, getQuote };
