import { Outlet } from 'react-router-dom';
import TelemetryBar from './TelemetryBar';
import CelestialNotification from '../common/CelestialNotification';
import Navbar from './Navbar';
import Footer from './Footer';
import PageTransition from '../common/PageTransition';

/**
 * Public Website Root Layout.
 * Contains the public telemetry ticker, announcement banner, navigation island, and galactic footer.
 * Kept completely separate from the Admin Portal root.
 */
export default function PublicLayout() {
  return (
    <>
      <header>
        <TelemetryBar />
        <CelestialNotification />
        <Navbar />
      </header>

      <main style={{ flex: 1, position: 'relative' }}>
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>

      <Footer />
    </>
  );
}
