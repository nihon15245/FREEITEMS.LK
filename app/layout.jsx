import "./globals.css";
import { AuthProvider } from "../context/AuthContext";

export const metadata = {
  title: "FREEITEMS.LK",
  description: "Find and share free items around Sri Lanka.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-bg-soft font-sans text-text antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
