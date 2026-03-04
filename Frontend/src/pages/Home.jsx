import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  Calendar, User, Clock, AlertCircle, MapPin, Phone, Mail,
  Facebook, Twitter, Instagram, Youtube, ChevronRight, Star,
  BookOpen, Users, Award, Shield, Heart, Globe
} from "lucide-react";
import img1 from "../assets/charle_baudlaire_1.jpg";
import img2 from "../assets/charle_baudlaire_2.jpg";
import img4 from "../assets/charle_baudlaire_4.webp";
import "../styles/global.css";
import "../styles/home.css";

export default function Home() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const newsRes = await api.get("/news");
      setNews(newsRes.data?.filter(item => item.visible !== false) || []);
    } catch (error) {
      console.error("Erreur chargement actualités:", error);
      setError("Impossible de charger les actualités");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      {/* SECTION HERO */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-badge">Établissement d'Excellence</div>
          <h1 className="hero-title">
            École Internationale Française
            <span className="hero-subtitle">Charles Baudelaire – Gafsa</span>
          </h1>
          <p className="hero-description">
            Un enseignement français d'excellence, de la maternelle au CM2,
            dans un environnement éducatif moderne, sécurisé et bienveillant.
          </p>
          <div className="hero-buttons">
            <Link to="/login" className="btn btn-primary btn-large">
              Espace Parent <ChevronRight size={20} />
            </Link>
            <Link to="/about" className="btn btn-outline btn-large">
              Découvrir l'école
            </Link>
          </div>
        </div>
        <div className="hero-wave">
          <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path fill="#ffffff" fillOpacity="1" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,154.7C960,171,1056,181,1152,170.7C1248,160,1344,128,1392,112L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>
      </section>

      {/* SECTION STATISTIQUES */}
      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👨‍🎓</div>
            <div className="stat-number">100+</div>
            <div className="stat-label">Élèves</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👨‍🏫</div>
            <div className="stat-number">25+</div>
            <div className="stat-label">Enseignants</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-number">8</div>
            <div className="stat-label">Classes</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <div className="stat-number">4+</div>
            <div className="stat-label">Années d'excellence</div>
          </div>
        </div>
      </section>

      {/* SECTION GALERIE */}
      <section className="gallery-section">
        <div className="section-header">
          <h2 className="section-title">Notre École en Images</h2>
          <p className="section-subtitle">Découvrez un environnement d'apprentissage exceptionnel</p>
        </div>
        <div className="gallery-grid">
          <div className="gallery-item gallery-item-large">
            <img src={img4} alt="École Charles Baudelaire" />
            <div className="gallery-overlay">
              <h3>Notre Établissement</h3>
              <p>Un cadre moderne et sécurisé</p>
            </div>
          </div>
          <div className="gallery-item">
            <img src={img1} alt="Classe" />
            <div className="gallery-overlay">
              <h3>Salles de Classe</h3>
              <p>Équipées pour l'excellence</p>
            </div>
          </div>
          <div className="gallery-item">
            <img src={img2} alt="Activités" />
            <div className="gallery-overlay">
              <h3>aefe</h3>
              
            </div>
          </div>
        </div>
      </section>

      {/* SECTION ACTUALITÉS */}
      <section className="news-section">
        <div className="section-header">
          <h2 className="section-title">Actualités de l'École</h2>
          <p className="section-subtitle">Restez informé des dernières nouvelles</p>
        </div>

        {loading ? (
          <div className="loading-spinner">Chargement...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : news.length === 0 ? (
          <div className="empty-state">
            <Calendar size={48} />
            <h3>Aucune actualité pour le moment</h3>
            <p>Les actualités seront publiées ici prochainement.</p>
          </div>
        ) : (
          <div className="news-grid">
            {news.slice(0, 3).map(item => (
              <div key={item._id} className="news-card">
                <div className="news-category">{item.category || "Actualité"}</div>
                <h3 className="news-title">{item.title}</h3>
                <p className="news-content">{item.content.substring(0, 120)}...</p>
                <div className="news-footer">
                  <div className="news-author">
                    <User size={16} />
                    <span>{item.author || "Administration"}</span>
                  </div>
                  <div className="news-date">
                    <Calendar size={16} />
                    <span>{new Date(item.createdAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>
                <Link to={`/actualites/${item._id}`} className="news-link">
                  Lire la suite <ChevronRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION VALEURS */}
      <section className="values-section">
        <div className="section-header">
          <h2 className="section-title">Nos Valeurs</h2>
          <p className="section-subtitle">Au cœur de notre pédagogie</p>
        </div>
        <div className="values-grid">
          <div className="value-card">
            <div className="value-icon">📚</div>
            <h3>Excellence Académique</h3>
            <p>Un enseignement français de qualité, reconnu internationalement</p>
          </div>
          <div className="value-card">
            <div className="value-icon">🌍</div>
            <h3>Ouverture Internationale</h3>
            <p>Une éducation tournée vers le monde et les cultures</p>
          </div>
          <div className="value-card">
            <div className="value-icon">🤝</div>
            <h3>Bienveillance</h3>
            <p>Un environnement sécurisé et épanouissant pour chaque élève</p>
          </div>
          <div className="value-card">
            <div className="value-icon">💡</div>
            <h3>Innovation</h3>
            <p>Des méthodes pédagogiques modernes et adaptées</p>
          </div>
        </div>
      </section>

      {/* SECTION CTA */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Prêt à Rejoindre Notre Communauté ?</h2>
          <p>Inscrivez votre enfant dès maintenant et offrez-lui une éducation d'excellence</p>
          <div className="cta-buttons">
            <Link to="/contact" className="btn btn-primary btn-large">
              Nous Contacter
            </Link>
            <Link to="/about" className="btn btn-outline-light btn-large">
              En Savoir Plus
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}