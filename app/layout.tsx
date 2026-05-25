import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/auth/auth-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "麻雀部",
  description: "仲間内の麻雀成績をかっこよく管理",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0D1529",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="antialiased">
        <AuthProvider>
          <div className="max-w-[640px] mx-auto relative min-h-screen">
            {children}
          </div>
        </AuthProvider>
        <Toaster
          theme="dark"
          position="bottom-center"
          offset={80}
          toastOptions={{
            style: {
              background: "#18243D",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#FFFFFF",
            },
          }}
        />
      </body>
    </html>
  );
}
