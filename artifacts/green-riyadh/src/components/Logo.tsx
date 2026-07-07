import React from 'react';
import { useAuth } from "@/contexts/AuthContext";

export function Logo({ className = "", light = false }: { className?: string, light?: boolean }) {
  const { lang } = useAuth();
  
  const textFill = light ? "#ffffff" : "currentColor";
  const iconFill = light ? "#ffffff" : "currentColor";
  
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Crescent */}
        <path d="M50 90C72.0914 90 90 72.0914 90 50C90 47.7816 89.819 45.6056 89.4727 43.4862C88.2435 59.9575 74.4578 73 57.5 73C40.5422 73 26.7565 59.9575 25.5273 43.4862C25.181 45.6056 25 47.7816 25 50C25 72.0914 42.9086 90 65 90C50 90 50 90 50 90Z" fill={iconFill} opacity="0.3"/>
        {/* Tree Silhouette */}
        <path d="M50 15L70 65H30L50 15Z" fill={iconFill}/>
        {/* Trunk */}
        <path d="M47 65H53V80H47V65Z" fill={iconFill}/>
        {/* 2030 Micro text */}
        <text x="50" y="86" fontSize="6" fill={iconFill} opacity="0.7" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1">2030</text>
      </svg>
      <span className="font-display font-semibold text-xl tracking-wide" style={{ color: textFill }}>
        {lang === 'ar' ? 'الرياض الخضراء' : 'Green Riyadh'}
      </span>
    </div>
  );
}
