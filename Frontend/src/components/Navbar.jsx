// src/components/Navbar.jsx
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        Charles Baudelaire
      </Link>

      <button className="mobile-menu-btn" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <div className={`navbar-links ${isOpen ? 'active' : ''}`}>
        <Link to="/about" className="navbar-link">À propos</Link>
        <Link to="/contact" className="navbar-link">Contact</Link>
        
        {!user ? (
          <Link to="/login" className="navbar-button">Connexion</Link>
        ) : (
          <>
            {user.role === "parent" && (
              <Link to="/parent" className="navbar-link">Espace Parent</Link>
            )}
            {user.role === "teacher" && (
              <Link to="/teacher" className="navbar-link">Espace Enseignant</Link>
            )}
            {user.role === "admin" && (
              <Link to="/admin" className="navbar-link">Admin</Link>
            )}
            <button onClick={logout} className="navbar-button">Déconnexion</button>
          </>
        )}
      </div>
    </nav>
  );
}