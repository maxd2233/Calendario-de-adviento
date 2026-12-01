import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function GiftIllustration({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 320 360" role="img" aria-label="Regalo ilustrado" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g-box" x1="60" y1="150" x2="260" y2="330" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A52A3A" /><stop offset="1" stopColor="#7E1827" />
        </linearGradient>
        <linearGradient id="g-lid" x1="40" y1="110" x2="280" y2="170" gradientUnits="userSpaceOnUse">
          <stop stopColor="#B23A48" /><stop offset="1" stopColor="#8D1E2E" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="322" rx="108" ry="18" fill="rgba(48,37,42,.08)" />
      <rect x="58" y="154" width="204" height="156" rx="18" fill="url(#g-box)" />
      <rect x="48" y="118" width="224" height="52" rx="16" fill="url(#g-lid)" />
      <rect x="148" y="118" width="24" height="192" fill="#B89454" />
      <rect x="48" y="132" width="224" height="18" fill="#B89454" opacity=".95" />
      <path d="M160 132C160 132 136 92 110 92C90 92 82 110 94 122C106 134 160 132 160 132Z" fill="#DDAAB2" stroke="#B89454" strokeWidth="6" strokeLinejoin="round" />
      <path d="M160 132C160 132 184 92 210 92C230 92 238 110 226 122C214 134 160 132 160 132Z" fill="#DDAAB2" stroke="#B89454" strokeWidth="6" strokeLinejoin="round" />
      <circle cx="160" cy="131" r="14" fill="#B89454" />
      <circle cx="160" cy="131" r="7" fill="#FBF4EA" opacity=".9" />
      <path d="M92 206C116 196 132 198 154 210" stroke="rgba(251,244,234,.28)" strokeWidth="3" strokeLinecap="round" />
      <path d="M206 248C224 240 236 242 250 250" stroke="rgba(251,244,234,.22)" strokeWidth="3" strokeLinecap="round" />
      <g stroke="#B89454" strokeWidth="2.5" strokeLinecap="round" opacity=".9">
        <path d="M42 74L42 90M34 82L50 82" /><path d="M274 64L274 78M267 71L281 71" /><path d="M252 286L252 298M246 292L258 292" />
      </g>
    </svg>
  );
}

export function SmallGiftMark() {
  return (
    <svg className="day-gift" viewBox="0 0 64 64" aria-hidden="true" fill="none">
      <rect x="12" y="28" width="40" height="28" rx="7" fill="currentColor" />
      <rect x="9" y="20" width="46" height="12" rx="5" fill="currentColor" />
      <rect x="29" y="20" width="6" height="36" fill="#FBF4EA" opacity=".85" />
      <path d="M32 22C32 22 26 14 20 14C16 14 15 18 18 21C21 24 32 22 32 22Z" stroke="#FBF4EA" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 22C32 22 38 14 44 14C48 14 49 18 46 21C43 24 32 22 32 22Z" stroke="#FBF4EA" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg className="day-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 118 0v3" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg className="day-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" /><path d="M8.5 12.5l2.5 2.5 4.5-5" />
    </svg>
  );
}

export function PrimaryButton({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="btn-primary" to={to}>{children}</Link>;
}
