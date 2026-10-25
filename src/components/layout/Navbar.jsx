import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../../store/authSlice';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../common/Avatar';

const Navbar = () => {
  const { displayName, user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/auth');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/communities" className="brand">
          <span className="brand-mark">D</span>
          <span>Discourse</span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/communities" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Discover
          </NavLink>
        </nav>
        <div className="nav-user">
          <Avatar name={displayName} size={32} />
          <div className="nav-user-text">
            <strong>{displayName}</strong>
            <small>{user?.email}</small>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Log out</button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
