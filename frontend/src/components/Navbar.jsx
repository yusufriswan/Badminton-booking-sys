import { Link } from 'react-router-dom';

const Navbar = () => {
    return (
        <nav className="navbar">
            <Link to="/" className="nav-logo">Badminton Court</Link>
            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/book">Book Court</Link>
                <Link to="/history">My Bookings</Link>
                <Link to="/admin">Admin</Link>
            </div>
        </nav>
    );
};

export default Navbar;
