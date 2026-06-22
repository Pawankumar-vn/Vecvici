"use client";

import { useEffect, useState } from "react";

export default function BorderFrame() {
  const [showBottom, setShowBottom] = useState(true);

  useEffect(() => {
    const checkScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;

      // Check if the page content fits in the viewport (i.e. no scroll bar is present)
      const contentFits = scrollHeight <= clientHeight;
      
      // Check if the scroll position is within 80px of the bottom
      const isAtBottom = scrollHeight - scrollTop - clientHeight <= 80;

      // Show bottom border if either condition is met
      setShowBottom(contentFits || isAtBottom);
    };

    // Run verification on mount, scroll, and resize
    checkScroll();
    window.addEventListener("scroll", checkScroll);
    window.addEventListener("resize", checkScroll, { passive: true });

    // Listen to dynamically loaded content/layout shifts using a ResizeObserver
    const observer = new ResizeObserver(() => {
      checkScroll();
    });
    observer.observe(document.body);

    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
      observer.disconnect();
    };
  }, []);

  const borderOpacityClass = showBottom ? "opacity-100" : "opacity-0";
  const borderBottomSpacing = showBottom ? "bottom-[20px]" : "bottom-0";

  return (
    <div className="fixed inset-6 pointer-events-none z-50">
      {/* Top Border */}
      <div className="absolute top-0 left-[20px] right-[20px] h-[1px] bg-white/20" />

      {/* Left Border */}
      <div
        className="absolute left-0 top-[20px] w-[1px] bg-white/20 transition-all duration-300 ease-in-out"
        style={{ bottom: showBottom ? "20px" : "0px" }}
      />

      {/* Right Border */}
      <div
        className="absolute right-0 top-[20px] w-[1px] bg-white/20 transition-all duration-300 ease-in-out"
        style={{ bottom: showBottom ? "20px" : "0px" }}
      />

      {/* Top Left Corner SVG (Chamfer) */}
      <svg className="absolute top-0 left-0 w-[20px] h-[20px]">
        <line x1="0" y1="20" x2="20" y2="0" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      </svg>

      {/* Top Right Corner SVG (Chamfer) */}
      <svg className="absolute top-0 right-0 w-[20px] h-[20px]">
        <line x1="0" y1="0" x2="20" y2="20" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      </svg>

      {/* Bottom Border */}
      <div
        className={`absolute bottom-0 left-[20px] right-[20px] h-[1px] bg-white/20 transition-opacity duration-300 ease-in-out ${borderOpacityClass}`}
      />

      {/* Bottom Left Corner SVG (Chamfer) */}
      <svg
        className={`absolute bottom-0 left-0 w-[20px] h-[20px] transition-opacity duration-300 ease-in-out ${borderOpacityClass}`}
      >
        <line x1="0" y1="0" x2="20" y2="20" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      </svg>

      {/* Bottom Right Corner SVG (Chamfer) */}
      <svg
        className={`absolute bottom-0 right-0 w-[20px] h-[20px] transition-opacity duration-300 ease-in-out ${borderOpacityClass}`}
      >
        <line x1="0" y1="20" x2="20" y2="0" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      </svg>
    </div>
  );
}
