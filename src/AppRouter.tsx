import { lazy } from 'react';

const NourCoches = lazy(() => import('./NourCoches.tsx'));
const Admin = lazy(() => import('./Admin.tsx'));
const LuxuryCollection = lazy(() => import('./LuxuryCollection.tsx'));
const Blog = lazy(() => import('./Blog.tsx'));
const FleetPage = lazy(() => import('./FleetPage.tsx'));
const ContactPage = lazy(() => import('./ContactPage.tsx'));

export default function AppRouter() {
  const path = window.location.pathname;

  if (path === '/admin') return <Admin />;
  if (path === '/luxury') return <LuxuryCollection />;
  if (path === '/blog' || path.startsWith('/blog/')) return <Blog />;
  if (path === '/fleet') return <FleetPage />;
  if (path === '/promos') return <FleetPage view="promo" />;
  if (path === '/for-sale') return <FleetPage view="sale" />;
  if (path === '/contact') return <ContactPage />;

  const carMatch = path.match(/^\/cars\/([^/]+)/);
  if (carMatch) {
    return <NourCoches carSlug={carMatch[1]} />;
  }

  return <NourCoches />;
}
