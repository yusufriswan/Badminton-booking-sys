const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const { connectDB } = require('./config/db');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Connect to database (won't exit if fails)
connectDB();

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Define Routes
app.use('/api/courts', require('./routes/courtRoutes'));
app.use('/api/equipment', require('./routes/equipmentRoutes'));
app.use('/api/coaches', require('./routes/coachRoutes'));
app.use('/api/rules', require('./routes/ruleRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
