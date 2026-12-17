import React from 'react';

interface EditorialArtProps {
  artKey?: string;
  customImageUrl?: string;
  className?: string;
}

export const EditorialArt: React.FC<EditorialArtProps> = ({
  artKey = 'watercolor-portrait',
  customImageUrl,
  className = '',
}) => {
  if (customImageUrl) {
    return (
      <img
        src={customImageUrl}
        alt="Journal entry artwork"
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  switch (artKey) {
    case 'sunlit-window':
      return (
        <svg viewBox="0 0 320 220" className={`w-full h-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sunWall" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EADCCB" />
              <stop offset="100%" stopColor="#C8B097" />
            </linearGradient>
            <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF7E6" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#E6C9A2" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#sunWall)" />
          <polygon points="40,0 200,0 290,220 110,220" fill="url(#sunBeam)" />
          <rect x="65" y="24" width="110" height="145" fill="none" stroke="#5A4236" strokeWidth="4" opacity="0.65" />
          <line x1="120" y1="24" x2="120" y2="169" stroke="#5A4236" strokeWidth="3" opacity="0.55" />
          <line x1="65" y1="95" x2="175" y2="95" stroke="#5A4236" strokeWidth="3" opacity="0.55" />
          <ellipse cx="225" cy="185" rx="45" ry="12" fill="#4B342B" opacity="0.18" />
          <path d="M210 185 Q215 135 235 120 M220 185 Q235 150 250 135" stroke="#3D4C3A" strokeWidth="2.5" fill="none" />
          <circle cx="236" cy="118" r="7" fill="#5D7052" opacity="0.7" />
          <circle cx="252" cy="134" r="6" fill="#5D7052" opacity="0.6" />
        </svg>
      );

    case 'coastal-cliffs':
      return (
        <svg viewBox="0 0 320 220" className={`w-full h-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="coastSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E9D6C3" />
              <stop offset="65%" stopColor="#D6A98F" />
              <stop offset="100%" stopColor="#B88777" />
            </linearGradient>
            <linearGradient id="coastSea" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6B7F82" />
              <stop offset="100%" stopColor="#3B4D54" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#coastSky)" />
          <circle cx="235" cy="68" r="24" fill="#FBF2E1" opacity="0.75" />
          <rect y="128" width="320" height="92" fill="url(#coastSea)" />
          <path d="M0 110 Q60 95 110 135 T210 220 L0 220 Z" fill="#4A3A35" opacity="0.9" />
          <path d="M0 138 Q55 125 95 155 T165 220 L0 220 Z" fill="#322522" />
          <path d="M165 150 Q220 144 275 154" stroke="#F5EFE6" strokeWidth="1.5" opacity="0.45" fill="none" />
          <path d="M190 172 Q245 168 305 176" stroke="#F5EFE6" strokeWidth="1.2" opacity="0.35" fill="none" />
        </svg>
      );

    case 'botanical-stem':
      return (
        <svg viewBox="0 0 320 220" className={`w-full h-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <rect width="320" height="220" fill="#F1E8DA" />
          <circle cx="170" cy="110" r="78" fill="#8C3D49" opacity="0.1" />
          <path d="M155 210 Q150 130 165 35" stroke="#3E4E3D" strokeWidth="2.5" fill="none" />
          <path d="M158 155 Q115 140 105 110 Q138 118 158 145 Z" fill="#5D7057" opacity="0.8" />
          <path d="M160 118 Q205 102 215 72 Q182 82 160 108 Z" fill="#4A5D46" opacity="0.85" />
          <path d="M162 82 Q122 66 116 40 Q145 50 162 74 Z" fill="#6D7F65" opacity="0.75" />
          <circle cx="166" cy="34" r="9" fill="#9A4250" opacity="0.75" />
          <circle cx="173" cy="38" r="6" fill="#C97A7E" opacity="0.75" />
        </svg>
      );

    case 'watercolor-portrait':
    default:
      return (
        <svg viewBox="0 0 360 320" className={`w-full h-full ${className}`} preserveAspectRatio="xMidYMid meet">
          <defs>
            <radialGradient id="blushWash" cx="68%" cy="46%" r="42%">
              <stop offset="0%" stopColor="#B84B59" stopOpacity="0.62" />
              <stop offset="55%" stopColor="#D67C7C" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#F6F0E6" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="umberWash" cx="46%" cy="54%" r="45%">
              <stop offset="0%" stopColor="#4A342E" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#F6F0E6" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Watercolor washes */}
          <circle cx="242" cy="145" r="98" fill="url(#blushWash)" />
          <ellipse cx="165" cy="195" rx="95" ry="75" fill="url(#umberWash)" />
          {/* Editorial silhouette / botanical portrait */}
          <path
            d="M128 282 C130 236 144 214 166 198 C154 182 146 160 152 135 C158 106 184 86 212 92 C238 98 248 124 238 148 C228 172 208 184 205 204 C228 216 244 242 246 282 Z"
            fill="#3B2925"
            opacity="0.88"
          />
          {/* Soft highlight profile */}
          <path
            d="M166 118 C150 132 144 152 148 170 C152 184 164 192 174 192 C180 192 186 184 186 174 C186 154 182 126 166 118 Z"
            fill="#EFE3D3"
          />
          {/* Loose ink hair strands */}
          <path
            d="M168 104 C194 78 232 92 240 128 C246 156 226 182 212 192 M180 96 C214 82 252 104 252 144 M156 122 C136 138 134 168 144 188"
            stroke="#2D1D1A"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.72"
          />
          {/* Delicate splatter flecks */}
          <circle cx="272" cy="112" r="3" fill="#9E3B49" opacity="0.55" />
          <circle cx="286" cy="134" r="2" fill="#9E3B49" opacity="0.4" />
          <circle cx="264" cy="186" r="2.5" fill="#5D3D35" opacity="0.45" />
          <circle cx="114" cy="212" r="2" fill="#5D3D35" opacity="0.35" />
        </svg>
      );
  }
};
