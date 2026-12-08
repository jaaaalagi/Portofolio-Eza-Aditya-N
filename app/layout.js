import localFont from "next/font/local";
// import { Jacquard_12 } from "next/font/google"; // Import Jacquard 12 - Temporarily disabled due to build error in Next 14
import "./globals.css";
import GridPattern from "@/components/ui/grid-pattern";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/layout/Providers/Theme";
import Header from "@/components/layout/Header";
import { Toaster } from "sonner";
import Footer from "@/components/layout/Footer";
import NextTopLoader from "nextjs-toploader";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const jacquard12 = localFont({
  src: "./fonts/Jacquard12-Regular.ttf",
  variable: "--font-jacquard-12",
  display: "swap",
});

export const metadata = {
  title: "Eza Aditya Nugroho Portfolio",
  icons: {
    icon: "/logo.png"
  },
  description: "Experienced fullstack developer specializing in modern web technologies. View my projects, skills, and experience.",
  keywords: "fullstack developer,backend developer, frontend developer, web development, JavaScript,JS, C#, CSharp, React, Node.js, portfolio",
  authors: [{ name: "Eza Aditya Nugroho" }],
  robots: "index, follow",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.className} ${jacquard12.variable} antialiased`}
      >

        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >

          <NextTopLoader />
          <Header />

          {children}

          <Footer />
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'font-semibold backdrop-blur-md text-black rounded-3xl',
            }}
          />

          <GridPattern
            width={200}
            height={200}
            x={-1}
            y={-1}
            className={cn(
              "[mask-image:linear-gradient(to_bottom,white,transparent)]",
            )}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
