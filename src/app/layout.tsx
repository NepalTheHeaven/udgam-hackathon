import type { Metadata, Viewport } from "next";
import { Anton, Public_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const anton = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const publicSans = Public_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "UDGAM National Level Hackathon | Birendra IT Club",
    template: "%s | UDGAM National Level Hackathon",
  },
  description:
    "UDGAM National Level Hackathon organized by Birendra IT Club at Birendra Multiple Campus, Chitwan, Nepal. Register your squad of 2 to 4 builders.",
  keywords: [
    "UDGAM",
    "UDGAM Hackathon",
    "National Level Hackathon Nepal",
    "Birendra IT Club",
    "Birendra Multiple Campus",
    "Chitwan Hackathon",
    "Nepal Tech Event",
  ],
  authors: [{ name: "Birendra IT Club" }],
  creator: "Birendra IT Club",
  publisher: "Birendra IT Club",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "UDGAM National Level Hackathon | Birendra IT Club",
    description:
      "National-level hackathon organized by Birendra IT Club, Birendra Multiple Campus, Chitwan, Nepal. Register your team of 2 to 4 builders.",
    siteName: "UDGAM National Level Hackathon",
  },
  twitter: {
    card: "summary_large_image",
    title: "UDGAM National Level Hackathon | Birendra IT Club",
    description:
      "National-level hackathon by Birendra IT Club in Chitwan, Nepal. Theme, tracks, and venue reveals incoming.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${publicSans.variable} dark h-full`}
    >
      <body className="min-h-full bg-[var(--color-paper)] text-[var(--color-ink-2)]">
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              borderRadius: 0,
              background: "var(--color-paper-2)",
              border: "1px solid var(--color-rule)",
              color: "var(--color-ink)",
            },
          }}
        />
      </body>
    </html>
  );
}
