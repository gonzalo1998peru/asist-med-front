import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";

export default function ScrollResetLayout() {
  const location = useLocation();

  useEffect(() => {
    // Limpia cualquier bloqueo de scroll
    document.body.classList.remove("overflow-hidden");
    document.documentElement.classList.remove("overflow-hidden");
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";

    // También reposiciona el scroll
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return <Outlet />;
}
