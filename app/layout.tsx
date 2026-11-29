import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RFP Response",
  description: "Air freight RFP automation for the RFP Response Team",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
