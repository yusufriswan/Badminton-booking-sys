const Equipment = require('../models/Equipment');
const { isDBConnected } = require('../config/db');

let mockEquipment = [
    { _id: 'eq1', name: 'Racket', type: 'racket', totalStock: 10, price: 5 },
    { _id: 'eq2', name: 'Shoes', type: 'shoe', totalStock: 8, price: 3 }
];

const getEquipment = async (req, res) => {
    try {
        if (isDBConnected()) {
            const equipment = await Equipment.find({});
            res.json(equipment);
        } else {
            res.json(mockEquipment);
        }
    } catch (error) {
        res.json(mockEquipment);
    }
};

const createEquipment = async (req, res) => {
    const { name, type, totalStock, price } = req.body;
    try {
        if (isDBConnected()) {
            const equipment = new Equipment({ name, type, totalStock, price });
            const created = await equipment.save();
            res.status(201).json(created);
        } else {
            const newEq = { _id: 'eq' + Date.now(), name, type, totalStock: totalStock || 5, price: price || 5 };
            mockEquipment.push(newEq);
            res.status(201).json(newEq);
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getEquipment, createEquipment, mockEquipment };
