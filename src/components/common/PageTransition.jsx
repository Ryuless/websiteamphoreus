import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Provides silky smooth page-to-page entrance animations and automatic smooth scroll-to-top
 * whenever the route pathname changes.
 */
export default function PageTransition({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <div key={pathname} className="cosmic-page-transition">
      {children}
    </div>
  );
}
