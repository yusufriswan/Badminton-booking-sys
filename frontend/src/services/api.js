import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    timeout: 3000
});

// Mock Data for when backend is not available
let mockCourts = [
    { _id: 'court1', name: 'Indoor Court 1', type: 'indoor', basePrice: 15, isActive: true },
    { _id: 'court2', name: 'Indoor Court 2', type: 'indoor', basePrice: 15, isActive: true },
    { _id: 'court3', name: 'Outdoor Court 1', type: 'outdoor', basePrice: 10, isActive: true },
    { _id: 'court4', name: 'Outdoor Court 2', type: 'outdoor', basePrice: 10, isActive: true }
];

let mockEquipment = [
    { _id: 'eq1', name: 'Racket', type: 'racket', totalStock: 10, price: 5 },
    { _id: 'eq2', name: 'Shoes', type: 'shoe', totalStock: 8, price: 3 }
];

let mockCoaches = [
    { _id: 'coach1', name: 'Coach John', hourlyRate: 25, isActive: true },
    { _id: 'coach2', name: 'Coach Sarah', hourlyRate: 30, isActive: true },
    { _id: 'coach3', name: 'Coach Mike', hourlyRate: 20, isActive: true }
];

let mockRules = [
    { _id: 'rule1', name: 'Peak Hours', type: 'peak', multiplier: 1.5, addAmount: 0, startTime: '18:00', endTime: '21:00', days: [], isActive: true }
];

let mockBookings = [];

// API functions with fallback to mock data
export const getCourts = async () => {
    try {
        const res = await api.get('/courts');
        return res;
    } catch {
        return { data: mockCourts };
    }
};

export const createCourt = async (data) => {
    try {
        const res = await api.post('/courts', data);
        return res;
    } catch {
        const newCourt = { _id: 'court' + Date.now(), ...data, isActive: true };
        mockCourts.push(newCourt);
        return { data: newCourt };
    }
};

export const updateCourt = async (id, data) => {
    try {
        const res = await api.put(`/courts/${id}`, data);
        return res;
    } catch {
        const idx = mockCourts.findIndex(c => c._id === id);
        if (idx >= 0) {
            mockCourts[idx] = { ...mockCourts[idx], ...data };
            return { data: mockCourts[idx] };
        }
        return { data: null };
    }
};

export const getEquipment = async () => {
    try {
        const res = await api.get('/equipment');
        return res;
    } catch {
        return { data: mockEquipment };
    }
};

export const createEquipment = async (data) => {
    try {
        const res = await api.post('/equipment', data);
        return res;
    } catch {
        const newEq = { _id: 'eq' + Date.now(), ...data };
        mockEquipment.push(newEq);
        return { data: newEq };
    }
};

export const getCoaches = async () => {
    try {
        const res = await api.get('/coaches');
        return res;
    } catch {
        return { data: mockCoaches };
    }
};

export const createCoach = async (data) => {
    try {
        const res = await api.post('/coaches', data);
        return res;
    } catch {
        const newCoach = { _id: 'coach' + Date.now(), ...data, isActive: true };
        mockCoaches.push(newCoach);
        return { data: newCoach };
    }
};

export const updateCoach = async (id, data) => {
    try {
        const res = await api.put(`/coaches/${id}`, data);
        return res;
    } catch {
        const idx = mockCoaches.findIndex(c => c._id === id);
        if (idx >= 0) {
            mockCoaches[idx] = { ...mockCoaches[idx], ...data };
            return { data: mockCoaches[idx] };
        }
        return { data: null };
    }
};

export const getRules = async () => {
    try {
        const res = await api.get('/rules');
        return res;
    } catch {
        return { data: mockRules };
    }
};

export const createRule = async (data) => {
    try {
        const res = await api.post('/rules', data);
        return res;
    } catch {
        const newRule = { _id: 'rule' + Date.now(), ...data, isActive: true };
        mockRules.push(newRule);
        return { data: newRule };
    }
};

export const updateRule = async (id, data) => {
    try {
        const res = await api.put(`/rules/${id}`, data);
        return res;
    } catch {
        const idx = mockRules.findIndex(r => r._id === id);
        if (idx >= 0) {
            mockRules[idx] = { ...mockRules[idx], ...data };
            return { data: mockRules[idx] };
        }
        return { data: null };
    }
};

export const getBookings = async () => {
    try {
        const res = await api.get('/bookings');
        return res;
    } catch {
        return { data: mockBookings };
    }
};

export const createBooking = async (data) => {
    try {
        const res = await api.post('/bookings', data);
        return res;
    } catch {
        const court = mockCourts.find(c => c._id === data.courtId);
        const coach = mockCoaches.find(c => c._id === data.coachId);

        // Calculate price
        const baseRate = court ? court.basePrice : 10;
        let equipmentCost = 0;
        if (data.equipment) {
            data.equipment.forEach(eq => {
                const item = mockEquipment.find(e => e._id === eq.item);
                if (item) equipmentCost += item.price * eq.quantity;
            });
        }
        const coachCost = coach ? coach.hourlyRate : 0;
        const totalPrice = baseRate + equipmentCost + coachCost;

        const newBooking = {
            _id: 'booking' + Date.now(),
            court: court,
            coach: coach,
            equipment: data.equipment || [],
            date: data.date,
            startTime: data.startTime,
            endTime: data.endTime,
            guestName: data.guestName || 'Guest',
            guestEmail: data.guestEmail || '',
            guestPhone: data.guestPhone || '',
            totalPrice: totalPrice,
            status: 'confirmed',
            createdAt: new Date().toISOString()
        };
        mockBookings.unshift(newBooking);
        return { data: newBooking };
    }
};

export const getQuote = async (data) => {
    try {
        const res = await api.post('/bookings/quote', data);
        return res;
    } catch {
        const court = mockCourts.find(c => c._id === data.courtId);
        const coach = mockCoaches.find(c => c._id === data.coachId);

        const baseRate = court ? court.basePrice : 10;
        const duration = 1;

        let equipmentCost = 0;
        if (data.equipment) {
            data.equipment.forEach(eq => {
                const item = mockEquipment.find(e => e._id === eq.item);
                if (item) equipmentCost += item.price * eq.quantity;
            });
        }

        const coachCost = coach ? coach.hourlyRate * duration : 0;
        const courtCost = baseRate * duration;

        return {
            data: {
                totalPrice: courtCost + equipmentCost + coachCost,
                breakdown: {
                    baseRate,
                    duration,
                    multipliers: 1,
                    additives: 0,
                    activeRules: [],
                    courtCost,
                    equipmentCost,
                    coachCost
                }
            }
        };
    }
};

export default api;
