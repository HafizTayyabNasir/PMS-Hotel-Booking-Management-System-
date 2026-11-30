import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Paramount PMS — Hotel Property Management System",
  description:
    "Hotel Property Management System with Simulated Channel Manager for Paramount Hospitality Group (Karachi & Islamabad).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F8FAFC] text-[#0F172A] font-sans">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
