import React, { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function SSOHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const userId = params.get('userId');
    const userType = params.get('userType');

    if (token && token !== "undefined" && userId) {
      hasRun.current = true;

      localStorage.setItem("authToken", token);
      localStorage.setItem("userId", userId);
      localStorage.setItem("userType", userType);

      const type = parseInt(userType, 10);

      setTimeout(() => {
        if (type === 1) navigate("/admin-dashboard", { replace: true });
        else if (type === 2) navigate("/member-dashboard", { replace: true });
        else if (type === 3) navigate("/vendor-dashboard", { replace: true });
        else navigate("/home", { replace: true });
      }, 100);

    } else {
      if (location.pathname === '/sso-handler') {
        navigate("/login", { replace: true });
      }
    }
  }, [navigate, location]);

  return (
    <div className="flex h-screen items-center justify-center flex-col">
      <h2 className="text-xl font-bold text-gray-700">Redirecting...</h2>
    </div>
  );
}
