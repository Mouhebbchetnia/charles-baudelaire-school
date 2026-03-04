import { MapPin, Phone, Mail, Facebook, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import "../styles/Contact.css"; // Import du fichier CSS

export default function Contact() {
  return (
    <div className="contact-page">
      {/* SECTION HERO */}
      <section className="contact-hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Contactez-nous</h1>
          <p className="hero-subtitle">
            Nous sommes là pour répondre à toutes vos questions
          </p>
        </div>
        <div className="hero-wave">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* SECTION INFORMATIONS */}
      <section className="contact-info">
        <div className="container">
          <div className="info-grid">
            {/* Adresse */}
            <div className="info-card">
              <div className="info-icon">
                <MapPin size={32} />
              </div>
              <h3>Adresse</h3>
              <address>
                Cité Bzaïnia,<br />
                Sidi Ahmed Zarroug,<br />
                2112 Gafsa, Tunisie
              </address>
              <a 
                href="https://maps.app.goo.gl/rGdJqD3ybesYqmEXA"
                target="_blank"
                rel="noopener noreferrer"
                className="info-link"
              >
                Voir sur Google Maps →
              </a>
            </div>

            {/* Téléphone */}
            <div className="info-card">
              <div className="info-icon">
                <Phone size={32} />
              </div>
              <h3>Téléphone</h3>
              <div className="phone-list">
                <a href="tel:+21698413114">+216 98 413 114</a>
                <a href="tel:+21627115415">+216 27 115 415</a>
              </div>
              <p className="info-note">Lun-Ven, 8h-17h</p>
            </div>

            {/* Email */}
            <div className="info-card">
              <div className="info-icon">
                <Mail size={32} />
              </div>
              <h3>Email</h3>
              <a href="mailto:charles.baudelaire.gaf@gmail.com" className="info-email">
                charles.baudelaire.gaf@gmail.com
              </a>
              <p className="info-note">Réponse sous 24h</p>
            </div>

            {/* Facebook */}
            <div className="info-card">
              <div className="info-icon">
                <Facebook size={32} />
              </div>
              <h3>Facebook</h3>
              <a 
                href="https://www.facebook.com/gschbaudelaire"
                target="_blank"
                rel="noopener noreferrer"
                className="info-social"
              >
                Groupe scolaire Charles Baudelaire
              </a>
              <p className="info-note">Suivez-nous !</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION HORAIRES ET MAP */}
      <section className="contact-main">
        <div className="container">
          <div className="contact-grid">
            {/* HORAIRES */}
            <div className="hours-card">
              <Clock size={32} />
              <h3>Horaires d'ouverture</h3>
              <div className="hours-list">
                <div className="hours-item">
                  <span>Lundi - Vendredi</span>
                  <span className="hours-value">8h00 - 17h00</span>
                </div>
                <div className="hours-item">
                  <span>Samedi</span>
                  <span className="hours-value closed">Fermé</span>
                </div>
                <div className="hours-item">
                  <span>Dimanche</span>
                  <span className="hours-value closed">Fermé</span>
                </div>
              </div>
            </div>

            {/* CARTE SIMPLE */}
            <div className="map-simple">
              <h3>Nous situer</h3>
              <div className="map-placeholder">
                <MapPin size={48} />
                <p>
                  Cité Bzaïnia, Sidi Ahmed Zarroug,<br />
                  2112 Gafsa, Tunisie
                </p>
                <a 
                  href="https://maps.app.goo.gl/rGdJqD3ybesYqmEXA"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-link"
                >
                  Ouvrir dans Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}