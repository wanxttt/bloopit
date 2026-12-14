
import type { Metadata } from "next";
import { Manrope, Inter, Caveat } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bloopit — Little things. Lovely details.",
  description:
    "Discover playful 3D printed objects, desk buddies, home decor and little things made to make you smile.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${inter.variable} ${caveat.variable}`}>
  <CartProvider>
    {children}
  </CartProvider>
</body>
    </html>
  );
}
