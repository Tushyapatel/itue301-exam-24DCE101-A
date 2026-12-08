import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="brand">
          <span className="brand-icon">M</span>
          <span>MediSlot</span>
        </NavLink>

        {token && (
          <>
            <nav className="nav-links" aria-label="Primary Navigation">
              {role === 'patient' && (
                <>
                  <NavLink
                    to="/book"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    Book Appointment
                  </NavLink>
                  <NavLink
                    to="/my-appointments"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    My Appointments
                  </NavLink>
                </>
              )}
              {role === 'doctor' && (
                <NavLink
                  to="/doctor"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  Doctor Panel
                </NavLink>
              )}
            </nav>

            <div className="nav-user">
              <span className="user-pill">
                {user?.name || 'User'}
                <span className="role-tag">{role}</span>
              </span>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
};

export default NavBar;
