import React from 'react';
import { Navbar, Container, Nav, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

const Navigation = () => {
  const { currentUser, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  /**
   * Get the first initial of the user's name for the avatar.
   */
  const getInitial = () => {
    if (!currentUser?.name) return '?';
    return currentUser.name.charAt(0).toUpperCase();
  };

  /**
   * Check if a given path is the current active route.
   */
  const isActive = (path) => location.pathname === path;

  return (
    <div className="navbar-wrapper">
      <Navbar className="navbar-custom" expand="lg">
        <Navbar.Brand as={Link} to="/dashboard">
          <svg className="brand-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="leaf-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
            </defs>
            <path d="M17.5,3C13.5,3 10.5,6.5 10.5,10.5C10.5,11.5 10.8,12.5 11.2,13.4L4.8,19.8C4.4,20.2 4.4,20.8 4.8,21.2C5.2,21.6 5.8,21.6 6.2,21.2L12.6,14.8C13.5,15.2 14.5,15.5 15.5,15.5C19.5,15.5 23,12.5 23,8.5C23,4.5 20,3 17.5,3ZM15.5,13.5C14.1,13.5 12.8,12.9 12,12C12.9,11.2 13.5,9.9 13.5,8.5C13.5,7.7 13.2,6.9 12.7,6.3C13.9,5.2 15.6,4.8 17.2,5C17.3,5 17.4,5 17.5,5C19.5,5 21,6.5 21,8.5C21,11.5 18.5,13.5 15.5,13.5Z" />
          </svg>
          <span className="brand-text">ESPACES<br/>VERTS</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          {currentUser ? (
            <>
              <Nav className="me-auto ms-3">
                <Nav.Link
                  as={Link}
                  to="/dashboard"
                  className={isActive('/dashboard') ? 'active-link' : ''}
                >
                  Tableau de Bord
                </Nav.Link>

                <Nav.Link
                  as={Link}
                  to="/jardins"
                  className={isActive('/jardins') ? 'active-link' : ''}
                >
                  Les Jardins
                </Nav.Link>

                {hasRole('garden') && (
                  <Nav.Link
                    as={Link}
                    to="/gestion-jardins"
                    className={isActive('/gestion-jardins') ? 'active-link' : ''}
                  >
                    Gestion Jardins
                  </Nav.Link>
                )}

                <Nav.Link
                  as={Link}
                  to="/plantes"
                  className={isActive('/plantes') ? 'active-link' : ''}
                >
                  Plantes
                </Nav.Link>

                {hasRole('admin') && (
                  <Nav.Link
                    as={Link}
                    to="/admin-users"
                    className={isActive('/admin-users') ? 'active-link' : ''}
                  >
                    Administration
                  </Nav.Link>
                )}
              </Nav>

              <Nav className="align-items-center gap-3">
                {/* User avatar + name */}
                <div className="navbar-text-custom">
                  <div className="nav-user-avatar">{getInitial()}</div>
                  <span>
                    {currentUser.name}
                    {currentUser.role === 'admin' && (
                      <Badge bg="danger" pill className="ms-2">Admin</Badge>
                    )}
                    {currentUser.role === 'garden' && (
                      <Badge bg="success" pill className="ms-2">Jardinier</Badge>
                    )}
                    {currentUser.role === 'plant' && (
                      <Badge bg="warning" text="dark" pill className="ms-2">Plantes</Badge>
                    )}
                    {currentUser.role === 'garden,plant' && (
                      <Badge bg="success" pill className="ms-2">Jardinier &amp; Plantes</Badge>
                    )}
                  </span>
                </div>

                {/* Logout */}
                <Button className="btn-logout" onClick={handleLogout}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  Déconnexion
                </Button>
              </Nav>
            </>
          ) : (
            <Nav className="ms-auto">
              <Nav.Link as={Link} to="/login">Connexion</Nav.Link>
              <Nav.Link as={Link} to="/register">Inscription</Nav.Link>
            </Nav>
          )}
        </Navbar.Collapse>
      </Navbar>
    </div>
  );
};

export default Navigation;