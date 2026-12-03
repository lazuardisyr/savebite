import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n/context";
import { Navbar } from "@/components/layout/Navbar";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { SplashScreen } from "@/components/layout/SplashScreen";
import { Footer } from "@/components/layout/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SaveBite — Surplus Food Rescue & Distribution",
  description: "Editorial culinary surplus food rescue platform powered by 6 core Data Structures & Algorithms.",
  icons: {
    icon: [
      { url: "/images/savebite-icon.svg", type: "image/svg+xml" },
      { url: "/images/savebite-logo.png", type: "image/png", sizes: "1024x1024" },
    ],
    shortcut: "/images/savebite-logo.png",
    apple: "/images/savebite-logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem('savebite_intro_seen')==='1'){document.documentElement.dataset.introSeen='true'}}catch(e){}`,
          }}
        />
        <SplashScreen />
        <SmoothScroll>
          <I18nProvider>
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </I18nProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
