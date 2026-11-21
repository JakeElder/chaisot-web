import type { SVGProps } from "react";

export const Logo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 16 24"
    fill="currentColor"
    role="img"
    aria-label="chaisot"
    {...props}
  >
    <text x="0" y="19" fontFamily="system-ui" fontSize="20" fontWeight="700">
      c
    </text>
  </svg>
);
