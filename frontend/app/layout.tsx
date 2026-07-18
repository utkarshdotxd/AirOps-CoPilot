import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AirOps CoPilot | DEL Dispatch Terminal",
  description: "AI-powered operational assessment and resource scheduling for flight intake operations at Indira Gandhi International Airport (DEL), New Delhi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
