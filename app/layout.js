import Visit from "@/components/marketing/Visit";
import { getPlatformSetting } from "@/lib/platform";
import { MARKETING_ORIGIN } from "@/lib/utils/domains.mjs";
import { Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export async function generateMetadata() {
  const icon =
    (await getPlatformSetting("platform_favicon_url")) || "/icons/ceylonra.svg";
  return {
    metadataBase: new URL(MARKETING_ORIGIN),
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
    title: { default: "Ceylonra", template: "%s | Ceylonra" },
    description: "Multi-tenant cloud POS system for Sri Lankan businesses",
    icons: { icon, apple: icon },
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "Ceylonra",
    },
    other: {
      "mobile-web-app-capable": "yes",
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en-LK"
      className={`${outfit.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#193fb9" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
      </head>
      <body
        className="h-full font-sans antialiased text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-[#0a0a0a] transition-colors duration-200"
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          <Visit />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
