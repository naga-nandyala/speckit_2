import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Personal Expense Tracker",
  description: "Track your daily expenses and spending patterns",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <nav className="bg-blue-600 text-white shadow-md">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold">
              Expense Tracker
            </Link>
            <div className="flex gap-4">
              <Link
                href="/"
                className="px-3 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/expenses"
                className="px-3 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                All Expenses
              </Link>
              <Link
                href="/expenses/add"
                className="px-3 py-2 bg-white text-blue-600 rounded hover:bg-gray-100 transition-colors font-medium"
              >
                Add Expense
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
