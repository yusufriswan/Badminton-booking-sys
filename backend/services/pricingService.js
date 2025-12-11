const Court = require('../models/Court');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');
const PricingRule = require('../models/PricingRule');

const calculatePrice = async ({ courtId, coachId, equipmentList, date, startTime, endTime }) => {
    // 1. Fetch Resources
    const court = await Court.findById(courtId);
    if (!court) throw new Error("Court not found");

    const coach = coachId ? await Coach.findById(coachId) : null;

    // Calculate Duration in Hours
    const startHour = parseInt(startTime.split(':')[0]) + parseInt(startTime.split(':')[1]) / 60;
    const endHour = parseInt(endTime.split(':')[0]) + parseInt(endTime.split(':')[1]) / 60;
    const duration = endHour - startHour;

    if (duration <= 0) throw new Error("Invalid duration");

    // 2. Base Price
    let baseRate = court.basePrice;

    // 3. Fetch Active Rules
    const rules = await PricingRule.find({ isActive: true });

    const bookingDate = new Date(date);
    const dayOfWeek = bookingDate.getDay();

    let totalMultiplier = 1;
    let totalAdd = 0;
    const activeRules = [];

    for (const rule of rules) {
        let isMatch = false;

        if (rule.days && rule.days.length > 0) {
            if (rule.days.includes(dayOfWeek)) isMatch = true;
        }

        if (rule.startTime && rule.endTime) {
            if (startTime >= rule.startTime && startTime < rule.endTime) {
                isMatch = true;
            }
        }

        if (rule.name.toLowerCase().includes('indoor') && court.type === 'indoor') {
            isMatch = true;
        }

        if (isMatch) {
            totalMultiplier *= rule.multiplier;
            totalAdd += rule.addAmount;
            activeRules.push(rule.name);
        }
    }

    let hourlyCourtPrice = (baseRate * totalMultiplier) + totalAdd;
    let totalCourtPrice = hourlyCourtPrice * duration;

    // 4. Equipment Price (flat fee per item)
    let equipmentPrice = 0;
    if (equipmentList && equipmentList.length > 0) {
        for (const reqItem of equipmentList) {
            const item = await Equipment.findById(reqItem.item);
            if (item) {
                equipmentPrice += (item.price * reqItem.quantity);
            }
        }
    }

    // 5. Coach Price (per hour)
    let coachPrice = 0;
    if (coach) {
        coachPrice = coach.hourlyRate * duration;
    }

    const grandTotal = totalCourtPrice + equipmentPrice + coachPrice;

    return {
        totalPrice: grandTotal,
        breakdown: {
            baseRate,
            duration,
            multipliers: totalMultiplier,
            additives: totalAdd,
            activeRules,
            courtCost: totalCourtPrice,
            equipmentCost: equipmentPrice,
            coachCost: coachPrice
        }
    };
};

module.exports = { calculatePrice };
