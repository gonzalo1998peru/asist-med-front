import React from "react";

type Props = {
  logoSrc?: string;
  titleLeft?: React.ReactNode;
  titleRight?: React.ReactNode;
};

export default function AppHeader({
  logoSrc = "/assets/logo-baños.png", // ⬅️ pon aquí tu ruta de logo real
  titleLeft = <>BAÑOS</>,
  titleRight = <>Centro de Salud</>,
}: Props) {
  return (
    <header className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={logoSrc}
            alt="Logo"
            className="w-9 h-9 rounded-full bg-white object-cover"
            onError={(e: any) => (e.currentTarget.style.display = "none")}
          />
          <div className="text-lg font-semibold tracking-wide">{titleLeft}</div>
          <span className="opacity-90">{titleRight}</span>
        </div>
        {/* aquí puedes poner el menú de usuario si quieres */}
      </div>
    </header>
  );
}
