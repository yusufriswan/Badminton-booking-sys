import { useState, useEffect } from 'react';
import { getBookings } from '../services/api';

const BookingHistory = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const res = await getBookings();
                setBookings(res.data || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    if (loading) {
        return <div className="card"><p>Loading bookings...</p></div>;
    }

    return (
        <div className="card">
            <h2>All Booking History</h2>
            {bookings.length === 0 ? (
                <p style={{ color: '#aaa' }}>No bookings yet. Go to "Book Court" to make your first booking!</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {bookings.map(booking => (
                        <div key={booking._id} style={{
                            background: '#2a2a2a',
                            padding: '1rem',
                            borderRadius: '8px',
                            borderLeft: `4px solid ${booking.status === 'confirmed' ? '#00d4ff' : '#ff4444'}`
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h3 style={{ margin: 0 }}>{booking.court?.name || 'Court'}</h3>
                                    <p style={{ margin: '0.25rem 0', color: '#00d4ff', fontSize: '0.9rem' }}>
                                        <strong>{booking.guestName || 'Guest'}</strong>
                                        {booking.guestEmail && <span style={{ color: '#aaa' }}> • {booking.guestEmail}</span>}
                                        {booking.guestPhone && <span style={{ color: '#aaa' }}> • {booking.guestPhone}</span>}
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
                                📅 {new Date(booking.date).toLocaleDateString()} | 🕐 {booking.startTime} - {booking.endTime}
                            </p>
                            {booking.coach && <p style={{ margin: '0.25rem 0' }}>🏸 Coach: {booking.coach.name}</p>}
                            {booking.equipment && booking.equipment.length > 0 && (
                                <p style={{ margin: '0.25rem 0' }}>
                                    🎾 Equipment: {booking.equipment.map(e => `${e.item?.name || 'Item'} x${e.quantity}`).join(', ')}
                                </p>
                            )}
                            <p style={{ margin: '0.5rem 0 0 0', fontWeight: 'bold', color: '#00d4ff', fontSize: '1.1rem' }}>
                                💰 Total: ${booking.totalPrice?.toFixed(2)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BookingHistory;
