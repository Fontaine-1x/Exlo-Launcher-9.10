"use client";

import { useEffect, useState, useRef } from "react";

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  speedX: number;
  speedY: number;
  pulse: number;
}

export function StarryBackground() {
  const [stars, setStars] = useState<Star[]>([]);
  const animationRef = useRef<number | null>(null);
  const starsRef = useRef<Star[]>([]);

  useEffect(() => {
    const generateStars = () => {
      const newStars: Star[] = [];
      const starCount = 40;

      for (let i = 0; i < starCount; i++) {
        newStars.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 2.5 + 0.5,
          opacity: Math.random() * 0.6 + 0.3,

          speedX: (Math.random() - 0.5) * 0.02,
          speedY: (Math.random() - 0.5) * 0.02,

          pulse: Math.random() * Math.PI * 2,
        });
      }

      starsRef.current = newStars;
      setStars(newStars);
    };

    generateStars();

    const animate = () => {
      starsRef.current = starsRef.current.map((star) => {
        let newX = star.x + star.speedX;
        let newY = star.y + star.speedY;

        if (newX < 0) newX = 100;
        if (newX > 100) newX = 0;
        if (newY < 0) newY = 100;
        if (newY > 100) newY = 0;

        const newPulse = star.pulse + 0.04;

        return {
          ...star,
          x: newX,
          y: newY,
          pulse: newPulse,
        };
      });

      setStars([...starsRef.current]);
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {stars.map((star) => {
        const pulseOpacity = star.opacity + Math.sin(star.pulse) * 0.15;

        return (
          <div
            key={star.id}
            className="absolute rounded-full"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: pulseOpacity,
              background: "white",
              boxShadow: `
                0 0 ${star.size * 2}px rgba(255,255,255,0.6),
                0 0 ${star.size * 6}px rgba(255,255,255,0.25),
                0 0 ${star.size * 10}px rgba(255,255,255,0.1)
              `,
              transition: "opacity 0.2s linear",
            }}
          />
        );
      })}
    </div>
  );
}
