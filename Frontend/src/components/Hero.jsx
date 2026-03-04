import { Link } from "react-router-dom";
import img1 from "../assets/charle_baudlaire_1.jpg";
import img2 from "../assets/charle_baudlaire_2.jpg";
import img4 from "../assets/charle_baudlaire_4.webp";
import logo from "../assets/logo_charles_baudlaire.jpg";

export default function Hero() {
  return (
    <section className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-24">

        {/* HERO TEXTE */}
        <div className="text-center mb-14">

          <h1 className="text-4xl md:text-5xl font-extrabold text-blue-800 mb-6">
            École Internationale Française Charles Baudelaire – Gafsa
          </h1>

          <p className="text-blue-700 text-lg max-w-3xl mx-auto leading-relaxed">
            Un enseignement français d’excellence, de la maternelle au CM2,
            dans un environnement éducatif moderne, sécurisé et bienveillant.
          </p>

          {/* BOUTON PRO */}
          <div className="mt-12">
            <Link
              to="/login"
              className="
                inline-block
                border-2 border-red-600
                text-white
                bg-red-600
                px-14 py-4
                rounded-xl
                text-lg font-semibold
                hover:bg-white
                hover:text-red-600
                transition duration-300
              "
            >
              Accéder à l’espace parent
            </Link>
          </div>
        </div>

        {/* LOGO SOUS HERO */}
        <div className="flex justify-center mb-16">
          <img
            src={logo}
            alt="Logo Charles Baudelaire"
            className="w-48 opacity-90"
          />
        </div>

        {/* IMAGES ÉCOLE */}
        <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-6">
          <img
            src={img1}
            alt="École Charles Baudelaire"
            className="rounded-xl shadow-lg h-56 w-full object-cover"
          />
          <img
            src={img2}
            alt="Classe"
            className="rounded-xl shadow-lg h-56 w-full object-cover"
          />
          <img
            src={img4}
            alt="Activités scolaires"
            className="rounded-xl shadow-lg h-56 w-full object-cover"
          />
        </div>

      </div>
    </section>
  );
}
