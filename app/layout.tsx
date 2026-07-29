import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nova Immobilier — La référence immobilière à Tlemcen',
  description:
    'Agence immobilière indépendante à Tlemcen. Achat, vente, location et estimation gratuite — accompagnement complet en Algérie et depuis l’étranger.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://nova-immobilier.vercel.app'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
