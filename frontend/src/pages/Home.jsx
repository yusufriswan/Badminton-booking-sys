import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="card" style={{ textAlign: 'center', marginTop: '4rem' }}>
            <h1 style={{ fontSize: '3rem', margin: '0 0 2rem 0' }}>Welcome to the Smash Factory</h1>
            <p style={{ fontSize: '1.2rem', color: '#aaa', marginBottom: '3rem' }}>
                Premium Indoor & Outdoor Badminton Courts. Professional Coaching. High-quality Gear.
            </p>
            <Link to="/book">
                <button style={{ padding: '1rem 3rem', fontSize: '1.2rem', borderRadius: '50px' }}>
                    Book Now
                </button>
            </Link>
        </div>
    );
};

export default Home;
