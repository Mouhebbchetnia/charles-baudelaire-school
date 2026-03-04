import { Link } from "react-router-dom";
import { BookOpen, Globe, Users, Award, Heart, Sparkles, ChevronRight } from "lucide-react";
import imgAbout from "../assets/charle_baudlaire_3.jpg";
import "../styles/About.css"; // Import du fichier CSS

export default function About() {
  return (
    <div className="about-page">
      {/* SECTION HERO */}
      <section className="about-hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">À propos de notre école</h1>
          <p className="hero-subtitle">
            Découvrez l'histoire, les valeurs et la pédagogie de l'École Internationale Française Charles Baudelaire
          </p>
        </div>
        <div className="hero-wave">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* SECTION PRINCIPALE - MISSION */}
      <section className="mission-section">
        <div className="container">
          <div className="mission-grid">
            {/* TEXTE */}
            <div className="mission-text">
              <div className="section-badge">Notre Mission</div>
              
              <h2 className="section-title">
                Projet de l'École internationale française
                <span className="title-highlight">Charles Baudelaire - Lumière de connaissance</span>
              </h2>

              <div className="mission-description">
                <p>
                  Au sein d'un réseau mondial promouvant l'universalité et les valeurs humanistes, 
                  l'École internationale française Charles Baudelaire - Lumière de connaissance aspire 
                  à se hisser en tant qu'établissement d'excellence, adapté pour les niveaux de la 
                  maternelle (TPS, PS, MS, GS) jusqu'à l'élémentaire (CP, CE1, CE2, CM1, CM2).
                </p>
              </div>

              {/* STATISTIQUES */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-number">100+</div>
                  <div className="stat-label">Élèves</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">25+</div>
                  <div className="stat-label">Enseignants</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">8</div>
                  <div className="stat-label">Classes</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">4+</div>
                  <div className="stat-label">Années</div>
                </div>
              </div>
            </div>

            {/* IMAGE */}
            <div className="mission-image">
              <div className="image-decoration"></div>
              <img
                src={imgAbout}
                alt="École Charles Baudelaire"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION AXES PÉDAGOGIQUES */}
      <section className="pedagogy-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Nos axes pédagogiques</h2>
            <p className="section-subtitle">
              Une approche éducative complète pour former les citoyens de demain
            </p>
          </div>

          <div className="pedagogy-list">
            {/* AXE 1 */}
            <div className="pedagogy-card">
              <div className="card-icon blue">
                <BookOpen size={32} />
              </div>
              <div className="card-content">
                <h3>1. Développement des compétences linguistiques et du langage</h3>
                <p>
                  Nous considérons que l'offre d'une éducation en langue française est une porte ouverte 
                  à la fois sur la civilisation française et sur l'universalité. Notre école s'engage 
                  donc à créer un environnement propice à l'apprentissage du français, non seulement en 
                  tant que moyen de communication, mais aussi comme un outil de réussite scolaire et 
                  d'intégration sociale.
                </p>
                
                <div className="card-activities">
                  <div className="activity">
                    <h4>Club cinéma</h4>
                    <p>
                      En partenariat avec l'Alliance française de Gafsa, nos élèves découvrent le cinéma 
                      francophone lors de la Fête du Court Métrage.
                    </p>
                  </div>
                  <div className="activity">
                    <h4>Club d'expressions artistiques</h4>
                    <p>
                      Théâtre, danse, dessin, peinture et chanson française pour éveiller la sensibilité artistique.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* AXE 2 */}
            <div className="pedagogy-card">
              <div className="card-icon purple">
                <Globe size={32} />
              </div>
              <div className="card-content">
                <h3>2. Promotion de la dimension interculturelle</h3>
                <p>
                  En tant qu'école française à l'étranger, nous nous efforçons de devenir un espace de 
                  cohabitation, d'échange et d'enrichissement culturel, combinant la culture tunisienne 
                  locale avec la culture française et francophone.
                </p>
                <p className="quote">
                  "L'accès à la Culturethèque, la médiathèque en ligne de l'Institut français, est ouvert 
                  aussi bien aux enseignants qu'aux élèves, offrant ainsi un accès à des ressources 
                  numériques de haute qualité. Des conférences interculturelles seront encouragées pour 
                  promouvoir l'ouverture aux diverses cultures et langues."
                </p>
              </div>
            </div>

            {/* AXE 3 */}
            <div className="pedagogy-card">
              <div className="card-icon green">
                <Users size={32} />
              </div>
              <div className="card-content">
                <h3>3. Mobilisation des compétences collectives</h3>
                <p>
                  La réussite scolaire est au cœur de nos préoccupations. Nous aspirons à promouvoir une 
                  école axée sur la réussite, où la réussite académique conduit souvent à une réussite 
                  sociale. Pour y parvenir, nous transformons l'école en un lieu de rencontres, où les 
                  parents d'élèves sont nos partenaires privilégiés.
                </p>
                
                <div className="activity workshop">
                  <h4>
                    <Sparkles size={20} />
                    Ateliers environnementaux
                  </h4>
                  <p>
                    Ces ateliers, organisés de manière périodique, visent à intégrer davantage nos élèves 
                    dans leur environnement naturel, social et culturel. Ils aborderont des sujets tels que 
                    le tri sélectif, la préservation de la planète, tout en renforçant l'interaction entre 
                    l'enfant, l'école et la famille.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION VALEURS */}
      <section className="values-section">
        <div className="container">
          <h2 className="section-title white">Nos valeurs fondamentales</h2>
          <div className="values-grid">
            <div className="value-card">
              <Heart size={48} />
              <h3>Bienveillance</h3>
              <p>Un environnement sécurisé et épanouissant pour chaque enfant</p>
            </div>
            <div className="value-card">
              <Award size={48} />
              <h3>Excellence</h3>
              <p>Un enseignement français de qualité, reconnu internationalement</p>
            </div>
            <div className="value-card">
              <Globe size={48} />
              <h3>Ouverture</h3>
              <p>Une éducation tournée vers le monde et les cultures</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Prêt à rejoindre notre communauté ?</h2>
            <p>Inscrivez votre enfant et offrez-lui une éducation d'excellence</p>
            <div className="cta-buttons">
              <Link to="/contact" className="btn btn-primary">
                Nous contacter
                <ChevronRight size={20} />
              </Link>
              <Link to="/" className="btn btn-outline">
                Accueil
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}