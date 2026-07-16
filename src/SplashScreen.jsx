import React, { useEffect, useState } from "react";

export default function SplashScreen({ onFinish }) {
  const [exit, setExit] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => setExit(true), 1400);
    const finishTimer = setTimeout(onFinish, 1900);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div className={`splash-screen ${exit ? "splash-exit" : ""}`}>
      <img
        src="/images/bullwave-logo.png"
        className="splash-logo"
        alt="Bullwave Club"
      />
    </div>
  );
}