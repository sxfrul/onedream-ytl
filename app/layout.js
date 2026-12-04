// Root layout - wraps EVERY page of the site.
// (Later pages like /products or /cart automatically get the header,
// footer and language system from here, with zero extra work.)

import { Playfair_Display, Jost } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsappFloat from "@/components/WhatsappFloat";
import "./globals.css";

// Display font for headlines - elegant serif (Playfair Display)
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

// Body font - clean, modern sans-serif (Jost)
const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

// Site-wide metadata (what Google + WhatsApp link previews show)
export const metadata = {
  title: "Beauteeq by Sarah - Makeup, Skincare, Bags & Shoes",
  description:
    "A cosy Malaysian beauty boutique. Handpicked makeup, skincare, bags and shoes - chat with us on WhatsApp to order.",
};

export default function RootLayout({ children }) {
  return (
    // "en" is the default; the language system switches it client-side.
    <html lang="en" className={`${playfair.variable} ${jost.variable}`}>
      <body>
        <LanguageProvider>
          <CartProvider>
            {/* Skip link: hidden until focused - keyboard users jump to content */}
            <a href="#main" className="visually-hidden">
              Skip to content
            </a>
            <Header />
            <main id="main">{children}</main>
            <Footer />
            <WhatsappFloat />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
