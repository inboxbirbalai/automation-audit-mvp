import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'What Should I Automate? | Free AI Audit',
  description: 'Tell us what you do. We\'ll tell you what to automate. Free AI-powered automation audit for solopreneurs and freelancers.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
