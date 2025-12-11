import { useState, useEffect } from 'react';
import { getCourts, getEquipment, getCoaches, getBookings, getQuote, createBooking } from '../services/api';

const Booking = () => {
    const [courts, setCourts] = useState([]);
    const [equipment, setEquipment] = useState([]);
    const [coaches, setCoaches] = useState([]);

    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedCourt, setSelectedCourt] = useState('');
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [selectedEquipment, setSelectedEquipment] = useState({});
    const [selectedCoach, setSelectedCoach] = useState('');

    // Guest Info
    const [guestName, setGuestName] = useState('');
    const [guestEmail, setGuestEmail] = useState('');
    const [guestPhone, setGuestPhone] = useState('');

    const [existingBookings, setExistingBookings] = useState([]);
    const [quote, setQuote] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    // Fetch Resources
    useEffect(() => {
        const fetchData = async () => {
            const [c, e, ch] = await Promise.all([getCourts(), getEquipment(), getCoaches()]);
            setCourts(c.data || []);
            setEquipment(e.data || []);
            setCoaches((c.data || []).filter ? (ch.data || []).filter(coach => coach.isActive !== false) : []);
            if (c.data && c.data.length > 0) setSelectedCourt(c.data[0]._id);
        };
        fetchData();
    }, []);

    // Fetch Bookings
    useEffect(() => {
        const fetchB = async () => {
            const res = await getBookings();
            setExistingBookings(res.data || []);
        };
        fetchB();
    }, [selectedDate, success]);

    // Update Quote
    useEffect(() => {
        if (!selectedCourt || !selectedSlot) {
            setQuote(null);
            return;
        }

        const fetchQuote = async () => {
            try {
                const eqList = Object.entries(selectedEquipment)
                    .filter(([_, q]) => q > 0)
                    .map(([id, q]) => ({ item: id, quantity: q }));

                const res = await getQuote({
                    courtId: selectedCourt,
                    coachId: selectedCoach || null,
                    equipment: eqList,
                    date: selectedDate,
                    startTime: selectedSlot.start,
                    endTime: selectedSlot.end
                });
                setQuote(res.data);
            } catch (err) {
                console.error("Quote error", err);
                setQuote(null);
            }
        };
        fetchQuote();
    }, [selectedCourt, selectedSlot, selectedEquipment, selectedCoach, selectedDate]);


    const handleEquipmentChange = (id, quantity) => {
        setSelectedEquipment(prev => ({
            ...prev,
            [id]: parseInt(quantity) || 0
        }));
    };

    const handleBooking = async (e) => {
        if (e) e.preventDefault();

        if (!guestName.trim()) {
            setError('Please enter your name');
            return;
        }

        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const eqList = Object.entries(selectedEquipment)
                .filter(([_, q]) => q > 0)
                .map(([id, q]) => ({ item: id, quantity: q }));

            await createBooking({
                courtId: selectedCourt,
                coachId: selectedCoach || null,
                equipment: eqList,
                date: selectedDate,
                startTime: selectedSlot.start,
                endTime: selectedSlot.end,
                guestName: guestName.trim(),
                guestEmail: guestEmail.trim(),
                guestPhone: guestPhone.trim()
            });
            setSuccess('Booking Confirmed!');
            setSelectedSlot(null);
            setSelectedEquipment({});
            setSelectedCoach('');
            setQuote(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Booking Failed');
        } finally {
            setLoading(false);
        }
    };

    // Generate Slots
    const slots = [];
    for (let i = 6; i < 23; i++) {
        const start = `${i.toString().padStart(2, '0')}:00`;
        const end = `${(i + 1).toString().padStart(2, '0')}:00`;
        slots.push({ start, end });
    }

    // Check Availability for Grid
    const isSlotBooked = (slot) => {
        if (!selectedCourt || !existingBookings) return false;
        const relevant = existingBookings.filter(b => {
            if (!b.court) return false;
            const bDate = new Date(b.date).toISOString().split('T')[0];
            const courtId = b.court._id || b.court;
            return bDate === selectedDate && courtId === selectedCourt && b.status === 'confirmed';
        });

        return relevant.some(b => {
            return (slot.start < b.endTime && slot.end > b.startTime);
        });
    };

    // Get today's bookings for display
    const todaysBookings = existingBookings.filter(b => {
        const bDate = new Date(b.date).toISOString().split('T')[0];
        return bDate === selectedDate;
    });

    return (
        <div>
            <div className="card">
                <h2>Book a Court</h2>

                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    <div>
                        <label>Date:</label>
                        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
                    </div>

                    <div>
                        <label>Court:</label>
                        <select value={selectedCourt} onChange={e => setSelectedCourt(e.target.value)}>
                            {courts.map(c => (
                                <option key={c._id} value={c._id}>{c.name} ({c.type})</option>
                            ))}
                        </select>
                    </div>
                </div>

                <h3>Select Time Slot</h3>
                <div className="slot-grid">
                    {slots.map(slot => {
                        const booked = isSlotBooked(slot);
                        const isSelected = selectedSlot?.start === slot.start;
                        return (
                            <div
                                key={slot.start}
                                className={`slot ${booked ? 'booked-slot' : ''} ${isSelected ? 'active-slot' : ''}`}
                                onClick={() => !booked && setSelectedSlot(slot)}
                            >
                                {slot.start} - {slot.end}
                            </div>
                        )
                    })}
                </div>

                {selectedSlot && (
                    <div style={{ marginTop: '2rem', borderTop: '1px solid #444', paddingTop: '1rem' }}>

                        {/* Guest Info Section */}
                        <h3>Your Information</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label>Name *</label>
                                <input
                                    type="text"
                                    placeholder="Your Name"
                                    value={guestName}
                                    onChange={e => setGuestName(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label>Email</label>
                                <input
                                    type="email"
                                    placeholder="your@email.com"
                                    value={guestEmail}
                                    onChange={e => setGuestEmail(e.target.value)}
                                />
                            </div>
                            <div>
                                <label>Phone</label>
                                <input
                                    type="tel"
                                    placeholder="Phone Number"
                                    value={guestPhone}
                                    onChange={e => setGuestPhone(e.target.value)}
                                />
                            </div>
                        </div>

                        <h3>Extras</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <div>
                                <h4>Equipment Rental</h4>
                                {equipment.length === 0 ? (
                                    <p style={{ color: '#aaa' }}>No equipment available</p>
                                ) : (
                                    equipment.map(item => (
                                        <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', margin: '0.5rem 0' }}>
                                            <span>{item.name} (${item.price})</span>
                                            <input
                                                type="number"
                                                min="0"
                                                max={item.totalStock}
                                                value={selectedEquipment[item._id] || 0}
                                                onChange={(e) => handleEquipmentChange(item._id, e.target.value)}
                                                style={{ width: '60px' }}
                                            />
                                        </div>
                                    ))
                                )}
                            </div>
                            <div>
                                <h4>Coach</h4>
                                <select value={selectedCoach} onChange={e => setSelectedCoach(e.target.value)}>
                                    <option value="">None</option>
                                    {coaches.map(c => (
                                        <option key={c._id} value={c._id}>{c.name} (${c.hourlyRate}/hr)</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {quote && (
                            <div style={{ background: '#2a2a2a', padding: '1rem', marginTop: '1rem', borderRadius: '8px' }}>
                                <h3>Total Price: ${quote.totalPrice.toFixed(2)}</h3>
                                <ul style={{ fontSize: '0.9rem', color: '#ccc' }}>
                                    <li>Base Court Cost: ${quote.breakdown.courtCost.toFixed(2)}</li>
                                    <li>Equipment: ${quote.breakdown.equipmentCost.toFixed(2)}</li>
                                    <li>Coach: ${quote.breakdown.coachCost.toFixed(2)}</li>
                                    {quote.breakdown.activeRules && quote.breakdown.activeRules.length > 0 && (
                                        <li>Applied Rules: {quote.breakdown.activeRules.join(', ')}</li>
                                    )}
                                </ul>
                                <button
                                    type="button"
                                    onClick={handleBooking}
                                    disabled={loading}
                                    style={{
                                        width: '100%',
                                        marginTop: '1rem',
                                        padding: '1rem',
                                        fontSize: '1.2rem',
                                        fontWeight: 'bold',
                                        cursor: loading ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {loading ? 'Booking...' : 'Confirm Booking'}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {error && <div style={{ color: '#ff4444', marginTop: '1rem', padding: '1rem', background: 'rgba(255,0,0,0.1)', borderRadius: '8px' }}>{error}</div>}
                {success && <div style={{ color: '#00ff00', marginTop: '1rem', padding: '1rem', background: 'rgba(0,255,0,0.1)', borderRadius: '8px' }}>{success}</div>}
            </div>

            {/* Booking History Section */}
            <div className="card" style={{ marginTop: '2rem' }}>
                <h2>Bookings for {selectedDate}</h2>
                {todaysBookings.length === 0 ? (
                    <p style={{ color: '#aaa' }}>No bookings for this date.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {todaysBookings.map(booking => (
                            <div key={booking._id} style={{
                                background: '#2a2a2a',
                                padding: '1rem',
                                borderRadius: '8px',
                                borderLeft: `4px solid ${booking.status === 'confirmed' ? '#00d4ff' : '#ff4444'}`
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h3 style={{ margin: 0 }}>{booking.court?.name || 'Court'}</h3>
                                        <p style={{ margin: '0.25rem 0', color: '#00d4ff' }}>
                                            Booked by: <strong>{booking.guestName || 'Guest'}</strong>
                                        </p>
                                    </div>
                                    <span style={{
                                        background: booking.status === 'confirmed' ? '#00d4ff' : '#ff4444',
                                        color: 'black',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '20px',
                                        fontSize: '0.8rem'
                                    }}>
                                        {booking.status}
                                    </span>
                                </div>
                                <p style={{ margin: '0.5rem 0', color: '#aaa' }}>
                                    {booking.startTime} - {booking.endTime}
                                </p>
                                {booking.coach && <p style={{ margin: '0.25rem 0' }}>Coach: {booking.coach.name}</p>}
                                <p style={{ margin: '0.5rem 0 0 0', fontWeight: 'bold', color: '#00d4ff' }}>
                                    Total: ${booking.totalPrice?.toFixed(2)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Booking;
