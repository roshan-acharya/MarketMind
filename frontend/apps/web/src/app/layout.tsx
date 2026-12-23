import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { AppProvider } from "@/app/context";
import { Toaster } from "@/app/components/ui/sonner";
import { NavWrapper } from "@/app/nav-wrapper";

import "@workspace/ui/globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange>
          <AppProvider>
            <NavWrapper />
            <main className="pl-14">{children}</main>
            <Toaster position="bottom-right" />
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
