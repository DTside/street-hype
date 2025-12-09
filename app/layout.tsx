import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/features/CartDrawer";
import Header from "@/components/layout/Header"; // <--- Импорт
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Street Hype Store",
  description: "Limited sneaker drops",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    
    <html lang="en">
     <body className={inter.className}>
  <CartProvider>
    <Header />
    {children}
    <CartDrawer />
    
    {/* Добавляем это (Стиль: черный, richColors) */}
    <Toaster position="bottom-center" toastOptions={{
        style: { background: '#000', color: '#fff', border: '1px solid #333' },
        className: 'font-bold'
    }} />
    
  </CartProvider>
</body>
    </html>
  );
}