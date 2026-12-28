import { Geist, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AiAssistant from "./components/AiAssistant";
import { Toaster } from "react-hot-toast";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });

export const metadata = {
  title: "Bechedaw.com — Community Buy & Sell Marketplace",
  description: "Buy and sell pre-loved goods in Bangladesh: electronics, furniture, vehicles, books and more. Verified sellers, moderated listings, secure payments.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${bricolage.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-paper font-sans text-stone-900 antialiased" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('bechedaw-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}" }} />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <AiAssistant />
        <Toaster position="top-center" toastOptions={{ style: { borderRadius: "12px", fontSize: "14px" } }} />
      </body>
    </html>
  );
}
