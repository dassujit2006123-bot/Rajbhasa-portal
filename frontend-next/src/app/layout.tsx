import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import NavigationShell from "@/components/NavigationShell";

export const metadata: Metadata = {
  title: "राजभाषा (हिंदी सेल) - रक्षा अनुसंधान एवं विकास संगठन (DRDO)",
  description: "राजभाषा अनुभाग - Defence Research & Development Organisation (DRDO)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body>
        <AuthProvider>
          <NavigationShell>
            {children}
          </NavigationShell>
        </AuthProvider>
      </body>
    </html>
  );
}
