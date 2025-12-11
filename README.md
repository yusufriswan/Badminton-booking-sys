# Badminton Court Booking System (MERN)

A full-stack badminton court booking platform built with MongoDB, Express, React, and Node.js.

## 📋 Features

- **Court Booking**: Browse and book courts with real-time availability checking
- **Equipment Rental**: Rent badminton equipment (rackets, shuttlecocks, etc.)
- **Coach Booking**: Book professional coaches for training sessions
- **Dynamic Pricing**: Intelligent pricing with:
  - Base court rates
  - Equipment rental costs
  - Coach hourly rates
  - Weekend surcharge (+20%)
  - Peak hours surcharge (6 PM - 10 PM, +15%)
- **Price Estimation**: Get instant price quotes before booking
- **Conflict Detection**: Prevent double-booking of courts
- **User Management**: Track bookings by user

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- MongoDB 4.4+ (local or cloud)
- npm or yarn

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Configure Environment

Create `backend/.env`:
```env
MONGO_URI=mongodb://localhost:27017/badminton
PORT=4000
NODE_ENV=development
```

### 3. Seed Database (Optional)

```bash
cd backend
npm run seed
```

This creates sample courts, equipment, and coaches.

### 4. Start Services

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

Server runs on `http://localhost:4000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:5173`

## 📁 Project Structure

```
badminton-booking/
├── backend/                # Express backend
│   ├── config/
│   │   └── pricing.js     # Dynamic pricing rules
│   ├── models/            # MongoDB schemas
│   │   ├── Booking.js
│   │   ├── Coach.js
│   │   ├── Court.js
│   │   └── Equipment.js
│   ├── routes/
│   │   └── api.js         # API endpoints
│   ├── index.js           # Express app
│   ├── seed.js            # Database seeder
│   └── package.json
│
├── frontend/              # React + Vite
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   ├── pages/
│   │   │   ├── BookingForm.jsx
│   │   │   └── Home.jsx
│   │   └── services/
│   │       └── api.js
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## 🔌 API Endpoints

### Courts
- `GET /api/courts` - List all available courts
- `GET /api/courts/:id` - Get court details
- `POST /api/courts/:courtId/availability` - Check availability

### Equipment
- `GET /api/equipment` - List all equipment

### Coaches
- `GET /api/coaches` - List all active coaches

### Bookings
- `GET /api/bookings` - List all confirmed bookings
- `GET /api/bookings/user/:userName` - Get user's bookings
- `POST /api/bookings/estimate` - Get price estimate
  ```json
  {
    "courtId": "...",
    "start": "2024-12-15T10:00:00",
    "end": "2024-12-15T12:00:00",
    "equipmentIds": ["..."],
    "coachId": "..."
  }
  ```
- `POST /api/bookings` - Create booking
  ```json
  {
    "userName": "John Doe",
    "userEmail": "john@example.com",
    "courtId": "...",
    "start": "2024-12-15T10:00:00",
    "end": "2024-12-15T12:00:00",
    "equipmentIds": ["..."],
    "coachId": "..."
  }
  ```
- `PUT /api/bookings/:id/cancel` - Cancel a booking

## 💰 Pricing Rules

Prices are calculated based on:

1. **Court Base Rate** × hours
2. **Equipment Costs** × hours (for each item)
3. **Coach Rate** × hours (if coach is booked)
4. **Weekend Surcharge**: +20% on Saturdays and Sundays
5. **Peak Hours Surcharge**: +15% for bookings between 6 PM - 10 PM

Example: 2-hour court booking on Saturday evening with coach:
- Base: $20 × 2 = $40
- Coach: $35 × 2 = $70
- Subtotal: $110
- Weekend surcharge: $110 × 1.2 = $132
- Peak hours surcharge: $132 × 1.15 = $151.80

## 🔐 Security & Production

This is a scaffold for learning/development. Before production, add:

- ✅ Authentication (JWT/OAuth)
- ✅ Input validation and sanitization
- ✅ Rate limiting
- ✅ HTTPS
- ✅ Database backups
- ✅ Error logging
- ✅ CORS restrictions
- ✅ Admin dashboard

## 📝 License

MIT

## 🤝 Contributing

Feel free to submit issues and enhancement requests!
"# Badminton-booking-sys" 
