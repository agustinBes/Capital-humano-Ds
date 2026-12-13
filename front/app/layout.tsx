import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import MyFooter from '../componentes/footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'C@pital Humano',
  description: 'Aplicacion externa de la empresa para la evaluacion de candidatos ',
  icons: {
    icon: "/gestion.gif",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} d-flex min-vh-100 flex-column`}>
        {children}
        <MyFooter />
      </body>
    </html>
  );
}