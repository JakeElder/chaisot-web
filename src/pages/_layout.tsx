import "../globals.css";

import type { ReactNode } from "react";

import { GlobalErrorBoundary } from "../components/client/GlobalErrorBoundary";

export default function RootLayout({ children }: { children: ReactNode }) {
  return <GlobalErrorBoundary>{children}</GlobalErrorBoundary>;
}
