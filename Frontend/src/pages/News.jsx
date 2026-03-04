// src/pages/News.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, User, ArrowLeft, Home, RefreshCw } from "lucide-react";
import api from "../services/api";
import "../styles/news.css"; // Import du fichier CSS séparé

export default function News() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/comments");
      
      // Filtrer et trier par date
      const adminNews = (res.data || [])
        .filter(item => item.name === "Administration" || item.type === "news")
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setNews(adminNews);
    } catch (error) {
      console.error("Error fetching news:", error);
      setError("Impossible de charger les actualités. Veuillez réessayer.");
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="news-page">
      <div className="news-wrapper">
        <div className="news-container">
          
          {/* Navigation - Fil d'Ariane */}
          <div className="news-breadcrumb">
            <div className="breadcrumb-left">
              <Link to="/" className="breadcrumb-link">
                <Home size={18} />
                Accueil
              </Link>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-current">Actualités</span>
            </div>
            
            <button
              onClick={fetchNews}
              disabled={loading}
              className="refresh-btn"
            >
              <RefreshCw className={`refresh-icon ${loading ? 'spinning' : ''}`} size={16} />
              {loading ? 'Chargement...' : 'Actualiser'}
            </button>
          </div>

          {/* En-tête */}
          <div className="news-header">
            <h1 className="news-title">Actualités de l'École</h1>
            <p className="news-subtitle">
              Restez informé des dernières nouvelles, événements et annonces 
              de l'École Internationale Charles Baudelaire.
            </p>
            <span className="news-count">
              {news.length} actualité{news.length > 1 ? 's' : ''}
            </span>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="news-error">
              <p>{error}</p>
              <button onClick={fetchNews} className="error-retry-btn">
                Réessayer
              </button>
            </div>
          )}

          {/* État de chargement */}
          {loading && !error && (
            <div className="news-loading">
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Chargement des actualités...</p>
              </div>
            </div>
          )}

          {/* État vide */}
          {!loading && !error && news.length === 0 && (
            <div className="news-empty">
              <div className="empty-card">
                <Calendar className="empty-icon" size={48} />
                <h3>Aucune actualité pour le moment</h3>
                <p>Les actualités de l'école seront publiées ici.</p>
                <div className="empty-buttons">
                  <Link to="/" className="empty-btn primary">
                    <ArrowLeft size={18} />
                    Retour à l'accueil
                  </Link>
                  <button onClick={fetchNews} className="empty-btn secondary">
                    <RefreshCw size={18} />
                    Rafraîchir
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Grille d'actualités */}
          {!loading && !error && news.length > 0 && (
            <>
              <div className="news-grid">
                {news.map((item) => (
                  <article key={item._id} className="news-card">
                    <div className="news-card-header">
                      <span className="news-badge">
                        <Calendar size={12} />
                        Actualité
                      </span>
                      <span className="news-date">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <h3 className="news-card-title">
                      {item.title || "Nouvelle actualité"}
                    </h3>

                    <div className="news-card-content">
                      <p>{item.message}</p>
                      {item.message && item.message.length > 200 && (
                        <button className="read-more-btn">
                          Lire la suite...
                        </button>
                      )}
                    </div>

                    <div className="news-card-footer">
                      <div className="news-author">
                        <User size={14} />
                        <span>{item.name || "Administration"}</span>
                      </div>
                      <Link to={`/actualites/${item._id}`} className="news-details-link">
                        Détails →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              {/* Section Archives */}
              <div className="news-archive">
                <div className="archive-header">
                  <div>
                    <h3>Archives des actualités</h3>
                    <p>Retrouvez toutes les actualités précédentes</p>
                  </div>
                  <div className="archive-buttons">
                    <button className="archive-btn">Trier par date</button>
                    <button className="archive-btn">Filtrer par catégorie</button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Lien de retour */}
          <div className="back-home">
            <Link to="/" className="back-home-link">
              <ArrowLeft size={18} />
              Retour à la page d'accueil
            </Link>
          </div>

          {/* Footer */}
          <footer className="news-footer">
            <p>© {new Date().getFullYear()} École Internationale Charles Baudelaire - Gafsa</p>
            <small>Toutes les actualités sont publiées par l'administration de l'école</small>
          </footer>

        </div>
      </div>
    </div>
  );
}