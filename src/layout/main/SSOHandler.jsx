import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SSOHandler() {
  const navigate = useNavigate();
  const hasRun = useRef(false);
  const [status, setStatus] = useState("Verifying Security Handshake...");

  // Backend URL (Make sure this points to your Node Backend)
  const API_EXCHANGE_URL = "/api/admin/exchange-token";

  useEffect(() => {
    if (hasRun.current) return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');

    if (code) {
      hasRun.current = true;
      setStatus("Exchanging keys...");

      // 1. Call Backend to exchange Code for Token
      fetch(API_EXCHANGE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code })
      })
      .then(res => res.json())
      .then(data => {
        if (data.result && data.result.token) {
          // 2. SUCCESS: We got the token securely!
          const { token, data: user } = data.result;

          localStorage.setItem("authToken", token);
          localStorage.setItem("userId", user.id);
          localStorage.setItem("userType", user.user_type);

          setStatus("Access Granted. Redirecting...");

          // 3. Clean URL
          window.history.replaceState({}, document.title, "/");

          // 4. Redirect
          setTimeout(() => {
             const type = parseInt(user.user_type, 10);
             if (type === 1) navigate("/admin-dashboard", { replace: true });
             else if (type === 2) navigate("/member-dashboard", { replace: true });
             else if (type === 3) navigate("/vendor-dashboard", { replace: true });
             else navigate("/home", { replace: true });
          }, 500);
        } else {
          console.error("Exchange Failed", data);
          setStatus("Security Token Expired or Invalid.");
          setTimeout(() => navigate("/login"), 2000);
        }
      })
      .catch(err => {
        console.error("Network Error", err);
        setStatus("Network Handshake Failed.");
      });

    } else {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-50 flex-col">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mb-4"></div>
      <h2 className="text-xl font-bold text-gray-700">{status}</h2>
    </div>
  );
}