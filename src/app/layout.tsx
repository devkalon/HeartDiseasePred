import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { APP_NAME, APP_DESCRIPTION } from '@/lib/constants';
import { TooltipProvider } from '@/components/ui/tooltip';

export const metadata: Metadata = {
  title: `${APP_NAME} — AI-Powered Heart Disease Prediction`,
  description: APP_DESCRIPTION,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        style={
          {
            '--font-sans': 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
            '--font-heading': '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif',
            '--font-geist-mono':
              '"Cascadia Mono", "Consolas", "Courier New", ui-monospace, monospace',
          } as React.CSSProperties
        }
        className="font-sans antialiased min-h-screen flex flex-col"
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
