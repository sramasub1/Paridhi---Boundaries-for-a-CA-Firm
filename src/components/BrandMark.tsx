import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="14" fill="#162650" />
    <circle
      cx="32"
      cy="32"
      r="20"
      stroke="#14A39A"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeDasharray="98 28"
      transform="rotate(-48 32 32)"
    />
    <circle cx="45.5" cy="17.5" r="3.4" fill="#F4A51C" />
    <path
      d="M24.5 45.5V20.5h10.5c5.5 0 9.2 3.5 9.2 8.5s-3.7 8.5-9.2 8.5h-5.5"
      stroke="#FFFFFF"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="22.2" y="43" width="4.6" height="4.6" rx="1.2" fill="#14A39A" />
  </svg>
);
