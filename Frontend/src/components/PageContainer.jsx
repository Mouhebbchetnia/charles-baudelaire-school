// src/components/PageContainer.jsx
export default function PageContainer({ children }) {
  return (
    <div className="pt-28 px-6 max-w-7xl mx-auto min-h-screen">
      {children}
    </div>
  );
}