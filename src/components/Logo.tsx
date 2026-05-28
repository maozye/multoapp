interface LogoProps {
  size?: number;
}

const Logo: React.FC<LogoProps> = ({ size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* 2×2 coloured tile grid */}
    <rect x="0"  y="0"  width="17" height="17" rx="4" fill="currentColor" />
    <rect x="23" y="0"  width="17" height="17" rx="4" fill="currentColor" />
    <rect x="0"  y="23" width="17" height="17" rx="4" fill="currentColor" />
    <rect x="23" y="23" width="17" height="17" rx="4" fill="currentColor" />

    {/* × symbol crossing the centre gap */}
    <line x1="13" y1="13" x2="27" y2="27" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="27" y1="13" x2="13" y2="27" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export default Logo;
