import type { ComponentProps } from "react";

const LOGO_TEAL = "#0f7082";

type BeerusLogoProps = ComponentProps<"svg">;

const BeerusLogo = (props: BeerusLogoProps) => (
  <svg viewBox="0 0 512 512" aria-hidden="true" {...props}>
    <g transform="rotate(45 256 256)" strokeWidth={20.57} strokeLinejoin="round">
      <path
        d="M235.43 101.71A133.71 133.71 0 0 0 235.43 369.14Z"
        fill="currentColor"
        stroke="currentColor"
      />
      <path
        d="M276.57 142.86A133.71 133.71 0 0 1 276.57 410.29Z"
        fill={LOGO_TEAL}
        stroke={LOGO_TEAL}
      />
    </g>
  </svg>
);

export default BeerusLogo;
