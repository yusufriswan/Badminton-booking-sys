import { useState, useEffect } from 'react';
import {
    getCourts, createCourt, updateCourt,
    getEquipment, createEquipment,
    getCoaches, createCoach, updateCoach,
    getRules, createRule, updateRule
} from '../services/api';

const Admin = () => {
    const [courts, setCourts] = useState([]);
    const [equipment, setEquipment] = useState([]);
    const [coaches, setCoaches] = useState([]);
    const [rules, setRules] = useState([]);
    const [message, setMessage] = useState('');

    // Form States
    const [courtForm, setCourtForm] = useState({ name: '', type: 'indoor', basePrice: 10 });
    const [equipmentForm, setEquipmentForm] = useState({ name: '', type: 'racket', totalStock: 5, price: 5 });
    const [coachForm, setCoachForm] = useState({ name: '', hourlyRate: 20 });
    const [ruleForm, setRuleForm] = useState({
        name: '',
        type: 'peak',
        multiplier: 1.5,
        addAmount: 0,
        startTime: '18:00',
        endTime: '21:00',
        days: []
    });

    // Edit States
    const [editingCourt, setEditingCourt] = useState(null);
    const [editCourtPrice, setEditCourtPrice] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [c, e, ch, r] = await Promise.all([
            getCourts(),
            getEquipment(),
            getCoaches(),
            getRules()
        ]);
        setCourts(c.data || []);
        setEquipment(e.data || []);
        setCoaches(ch.data || []);
        setRules(r.data || []);
    };

    const showMessage = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    // Court Handlers
    const handleAddCourt = async (e) => {
        e.preventDefault();
        if (!courtForm.name) {
            showMessage('Please enter court name');
            return;
        }
        await createCourt(courtForm);
        showMessage('Court added!');
        setCourtForm({ name: '', type: 'indoor', basePrice: 10 });
        loadData();
    };

    const handleUpdateCourtPrice = async (courtId) => {
        await updateCourt(courtId, { basePrice: parseFloat(editCourtPrice) });
        showMessage('Court price updated!');
        setEditingCourt(null);
        setEditCourtPrice('');
        loadData();
    };

    // Equipment Handlers
    const handleAddEquipment = async (e) => {
        e.preventDefault();
        if (!equipmentForm.name) {
            showMessage('Please enter equipment name');
            return;
        }
        await createEquipment(equipmentForm);
        showMessage('Equipment added!');
        setEquipmentForm({ name: '', type: 'racket', totalStock: 5, price: 5 });
        loadData();
    };

    // Coach Handlers
    const handleAddCoach = async (e) => {
        e.preventDefault();
        if (!coachForm.name) {
            showMessage('Please enter coach name');
            return;
        }
        await createCoach(coachForm);
        showMessage('Coach added!');
        setCoachForm({ name: '', hourlyRate: 20 });
        loadData();
    };

    const handleToggleCoachAvailability = async (coach) => {
        await updateCoach(coach._id, { isActive: !coach.isActive });
        showMessage(`Coach ${coach.isActive ? 'marked unavailable' : 'marked available'}!`);
        loadData();
    };

    // Rule Handlers
    const handleAddRule = async (e) => {
        e.preventDefault();
        if (!ruleForm.name) {
            showMessage('Please enter rule name');
            return;
        }
        await createRule(ruleForm);
        showMessage('Pricing Rule added!');
        setRuleForm({ name: '', type: 'peak', multiplier: 1.5, addAmount: 0, startTime: '18:00', endTime: '21:00', days: [] });
        loadData();
    };

    const handleAddHolidayRule = async () => {
        await createRule({
            name: 'Holiday Pricing',
            type: 'holiday',
            multiplier: 2.0,
            addAmount: 10,
            startTime: '00:00',
            endTime: '23:59',
            days: []
        });
        showMessage('Holiday Pricing rule added!');
        loadData();
    };

    const handleToggleRuleActive = async (rule) => {
        await updateRule(rule._id, { isActive: !rule.isActive });
        showMessage(`Rule ${rule.isActive ? 'disabled' : 'enabled'}!`);
        loadData();
    };

    const handleDayToggle = (day) => {
        setRuleForm(prev => ({
            ...prev,
            days: prev.days.includes(day)
                ? prev.days.filter(d => d !== day)
                : [...prev.days, day]
        }));
    };

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div>
            <h1>Admin Dashboard</h1>
            {message && <div style={{ background: '#00d4ff', color: 'black', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{message}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>

                {/* Courts */}
                <div className="card">
                    <h2>Courts ({courts.length})</h2>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {courts.map(c => (
                            <li key={c._id} style={{ padding: '0.75rem 0', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <strong>{c.name}</strong> - {c.type}
                                    <br />
                                    <span style={{ color: '#00d4ff' }}>${c.basePrice}/hr</span>
                                </div>
                                {editingCourt === c._id ? (
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <input
                                            type="number"
                                            value={editCourtPrice}
                                            onChange={(e) => setEditCourtPrice(e.target.value)}
                                            style={{ width: '70px' }}
                                            placeholder="New price"
                                        />
                                        <button type="button" onClick={() => handleUpdateCourtPrice(c._id)} style={{ padding: '0.5rem' }}>Save</button>
                                        <button type="button" onClick={() => setEditingCourt(null)} style={{ background: '#666', padding: '0.5rem' }}>Cancel</button>
                                    </div>
                                ) : (
                                    <button type="button" onClick={() => { setEditingCourt(c._id); setEditCourtPrice(c.basePrice); }} style={{ padding: '0.5rem 1rem' }}>
                                        Edit Price
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                    <form onSubmit={handleAddCourt} style={{ marginTop: '1rem' }}>
                        <input
                            placeholder="Court Name"
                            value={courtForm.name}
                            onChange={e => setCourtForm({ ...courtForm, name: e.target.value })}
                        />
                        <select value={courtForm.type} onChange={e => setCourtForm({ ...courtForm, type: e.target.value })}>
                            <option value="indoor">Indoor</option>
                            <option value="outdoor">Outdoor</option>
                        </select>
                        <input
                            type="number"
                            placeholder="Base Price"
                            value={courtForm.basePrice}
                            onChange={e => setCourtForm({ ...courtForm, basePrice: parseFloat(e.target.value) || 10 })}
                        />
                        <button type="submit">Add Court</button>
                    </form>
                </div>

                {/* Coaches with Availability Toggle */}
                <div className="card">
                    <h2>Coaches ({coaches.length})</h2>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {coaches.map(c => (
                            <li key={c._id} style={{
                                padding: '0.75rem 0',
                                borderBottom: '1px solid #333',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                opacity: c.isActive === false ? 0.5 : 1
                            }}>
                                <div>
                                    <strong>{c.name}</strong>
                                    <br />
                                    <span style={{ color: '#00d4ff' }}>${c.hourlyRate}/hr</span>
                                    {c.isActive === false && <span style={{ marginLeft: '0.5rem', color: '#ff4444' }}>(Unavailable)</span>}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleToggleCoachAvailability(c)}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        background: c.isActive === false ? '#00d4ff' : '#ff4444'
                                    }}
                                >
                                    {c.isActive === false ? 'Make Available' : 'Mark Unavailable'}
                                </button>
                            </li>
                        ))}
                    </ul>
                    <form onSubmit={handleAddCoach} style={{ marginTop: '1rem' }}>
                        <input
                            placeholder="Coach Name"
                            value={coachForm.name}
                            onChange={e => setCoachForm({ ...coachForm, name: e.target.value })}
                        />
                        <input
                            type="number"
                            placeholder="Hourly Rate"
                            value={coachForm.hourlyRate}
                            onChange={e => setCoachForm({ ...coachForm, hourlyRate: parseFloat(e.target.value) || 20 })}
                        />
                        <button type="submit">Add Coach</button>
                    </form>
                </div>

                {/* Equipment */}
                <div className="card">
                    <h2>Equipment ({equipment.length})</h2>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {equipment.map(e => (
                            <li key={e._id} style={{ padding: '0.5rem 0', borderBottom: '1px solid #333' }}>
                                {e.name} - Stock: {e.totalStock} - ${e.price}
                            </li>
                        ))}
                    </ul>
                    <form onSubmit={handleAddEquipment} style={{ marginTop: '1rem' }}>
                        <input
                            placeholder="Equipment Name"
                            value={equipmentForm.name}
                            onChange={e => setEquipmentForm({ ...equipmentForm, name: e.target.value })}
                        />
                        <input
                            placeholder="Type (racket, shoe)"
                            value={equipmentForm.type}
                            onChange={e => setEquipmentForm({ ...equipmentForm, type: e.target.value })}
                        />
                        <input
                            type="number"
                            placeholder="Stock"
                            value={equipmentForm.totalStock}
                            onChange={e => setEquipmentForm({ ...equipmentForm, totalStock: parseInt(e.target.value) || 5 })}
                        />
                        <input
                            type="number"
                            placeholder="Price"
                            value={equipmentForm.price}
                            onChange={e => setEquipmentForm({ ...equipmentForm, price: parseFloat(e.target.value) || 5 })}
                        />
                        <button type="submit">Add Equipment</button>
                    </form>
                </div>

                {/* Pricing Rules */}
                <div className="card">
                    <h2>Pricing Rules ({rules.length})</h2>

                    {/* Quick Add Holiday Pricing Button */}
                    <button
                        type="button"
                        onClick={handleAddHolidayRule}
                        style={{
                            width: '100%',
                            marginBottom: '1rem',
                            background: 'linear-gradient(135deg, #ff6b6b, #ee5a5a)',
                            padding: '0.75rem'
                        }}
                    >
                        + Add Holiday Pricing (2x + $10)
                    </button>

                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {rules.map(r => (
                            <li key={r._id} style={{
                                padding: '0.75rem 0',
                                borderBottom: '1px solid #333',
                                opacity: r.isActive === false ? 0.5 : 1
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <strong>{r.name}</strong>
                                        <span style={{
                                            marginLeft: '0.5rem',
                                            background: r.type === 'holiday' ? '#ff6b6b' : r.type === 'peak' ? '#00d4ff' : '#666',
                                            padding: '0.2rem 0.5rem',
                                            borderRadius: '4px',
                                            fontSize: '0.75rem'
                                        }}>{r.type}</span>
                                        {r.isActive === false && <span style={{ marginLeft: '0.5rem', color: '#ff4444' }}>(Disabled)</span>}
                                        <br />
                                        <small style={{ color: '#aaa' }}>x{r.multiplier} +${r.addAmount} | {r.startTime} - {r.endTime}</small>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleToggleRuleActive(r)}
                                        style={{
                                            padding: '0.5rem',
                                            background: r.isActive === false ? '#00d4ff' : '#ff4444'
                                        }}
                                    >
                                        {r.isActive === false ? 'Enable' : 'Disable'}
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <form onSubmit={handleAddRule} style={{ marginTop: '1rem' }}>
                        <input
                            placeholder="Rule Name"
                            value={ruleForm.name}
                            onChange={e => setRuleForm({ ...ruleForm, name: e.target.value })}
                        />
                        <select value={ruleForm.type} onChange={e => setRuleForm({ ...ruleForm, type: e.target.value })}>
                            <option value="peak">Peak Hours</option>
                            <option value="weekend">Weekend</option>
                            <option value="holiday">Holiday</option>
                            <option value="custom">Custom</option>
                        </select>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="number"
                                step="0.1"
                                placeholder="Multiplier"
                                value={ruleForm.multiplier}
                                onChange={e => setRuleForm({ ...ruleForm, multiplier: parseFloat(e.target.value) || 1 })}
                                style={{ flex: 1 }}
                            />
                            <input
                                type="number"
                                placeholder="Add $"
                                value={ruleForm.addAmount}
                                onChange={e => setRuleForm({ ...ruleForm, addAmount: parseFloat(e.target.value) || 0 })}
                                style={{ flex: 1 }}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="time"
                                value={ruleForm.startTime}
                                onChange={e => setRuleForm({ ...ruleForm, startTime: e.target.value })}
                            />
                            <input
                                type="time"
                                value={ruleForm.endTime}
                                onChange={e => setRuleForm({ ...ruleForm, endTime: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                            {dayNames.map((name, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => handleDayToggle(i)}
                                    style={{
                                        background: ruleForm.days.includes(i) ? '#00d4ff' : '#333',
                                        color: ruleForm.days.includes(i) ? 'black' : 'white',
                                        padding: '0.5rem',
                                        fontSize: '0.8rem'
                                    }}
                                >
                                    {name}
                                </button>
                            ))}
                        </div>
                        <button type="submit" style={{ marginTop: '0.5rem' }}>Add Rule</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Admin;
