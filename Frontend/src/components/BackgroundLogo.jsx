import logo from "../assets/logo_charles_baudlaire.jpg";

export default function BackgroundLogo() {
  return (
    <div className="absolute inset-0 flex justify-center items-start pointer-events-none">
      <img
        src={logo}
        alt="Logo Charles Baudelaire"
        className="w-[900px] max-w-full opacity-10 mt-10"
      />
    </div>
  );
}
