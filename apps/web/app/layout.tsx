import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "3DGS-SAM-VR",
  description: "Labeled 3D Gaussian Splatting pipeline and viewer"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
