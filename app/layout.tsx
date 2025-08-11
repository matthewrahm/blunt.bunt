import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '1K',
  description: '1K = $1,000+',
  keywords: '1K, token, crypto, interactive, 3D',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css" />
        <link rel="icon" href="/1kclub-trans.png" sizes="any" />
      </head>
      <body>{children}</body>
    </html>
);
}
