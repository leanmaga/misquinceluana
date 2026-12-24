import './globals.css';
import invitation from '../public/invitacion.json';

const title = invitation.name + ' · ' + invitation.celebration;
const date = new Intl.DateTimeFormat(invitation.locale, {
  dateStyle: 'long', timeZone: invitation.timezone
}).format(new Date(invitation.date));
const description = 'Te invito a celebrar mis ' + invitation.age + ' años el ' + date + ' en ' + invitation.venue + '. ¡Te espero!';
const site = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://misquinceluana.vercel.app');
const image = new URL('/compartir.jpg', site).href;

export const metadata = {
  metadataBase: site,
  title, description,
  openGraph: {
    type: 'website', url: site.href, title, description,
    locale: invitation.locale.replace('-', '_'),
    images: [{ url: image, width: 736, height: 736, type: 'image/jpeg', alt: 'La princesa bajo la luna · ' + title }]
  },
  twitter: { card: 'summary', title, description, images: [image] },
  icons: { icon: { url: '/corona.svg', type: 'image/svg+xml', sizes: 'any' } }
};
export default function RootLayout({children}) { return <html lang="es"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@400;500;600&display=swap" rel="stylesheet"/></head><body>{children}</body></html>; }
