const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');

const checkAvailability = async ({ courtId, coachId, equipmentList, date, startTime, endTime }) => {
    // 1. Construct Date objects
    // Assuming date is a Date object or string YYYY-MM-DD
    // startTime, endTime are HH:mm

    // Helper to combine date and time strings slightly safer? 
    // Ideally we store everything as full Dates in DB. 
    // But currently Schema has date (Date) and startTime (String).
    // Queries will be easier if we just compare the string segments or converting everything.
    // However, simplest matching for "overlap" requires comparable values.
    // Strategy: Find all bookings on the SAME DATE. Then check time overlap.

    const targetDate = new Date(date);
    const startOfDate = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDate = new Date(targetDate.setHours(23, 59, 59, 999));

    // Get all bookings for this date (excluding cancelled ones)
    const existingBookings = await Booking.find({
        date: {
            $gte: startOfDate,
            $lte: endOfDate
        },
        status: 'confirmed'
    });

    // Filter for time overlap
    // Time format "HH:mm". String comparison works primarily if HH is 0-padded (it should be).
    // "09:00" < "10:00" - true.
    const isOverlapping = (bStart, bEnd, cStart, cEnd) => {
        return (cStart < bEnd && cEnd > bStart);
    };

    const overlappingBookings = existingBookings.filter(b =>
        isOverlapping(b.startTime, b.endTime, startTime, endTime)
    );

    // 2. Check Court
    const isCourtTaken = overlappingBookings.some(b => b.court.toString() === courtId);
    if (isCourtTaken) {
        return { available: false, error: 'Court is already booked for this time slot.' };
    }

    // 3. Check Coach
    if (coachId) {
        const isCoachTaken = overlappingBookings.some(b => b.coach && b.coach.toString() === coachId);
        if (isCoachTaken) {
            return { available: false, error: 'Coach is already booked for this time slot.' };
        }
    }

    // 4. Check Equipment
    if (equipmentList && equipmentList.length > 0) {
        // equipmentList: [{ item: 'id', quantity: 2 }]
        // We need to check each item type.

        for (const reqItem of equipmentList) {
            const equipmentDoc = await Equipment.findById(reqItem.item);
            if (!equipmentDoc) {
                return { available: false, error: `Equipment not found.` };
            }

            // Count total used in overlapping intervals
            let currentlyUsed = 0;
            overlappingBookings.forEach(b => {
                const found = b.equipment.find(e => e.item.toString() === reqItem.item);
                if (found) {
                    currentlyUsed += found.quantity;
                }
            });

            if (currentlyUsed + reqItem.quantity > equipmentDoc.totalStock) {
                return { available: false, error: `Not enough ${equipmentDoc.name} available. Need ${reqItem.quantity}, have ${equipmentDoc.totalStock - currentlyUsed}.` };
            }
        }
    }

    return { available: true };
};

module.exports = { checkAvailability };
