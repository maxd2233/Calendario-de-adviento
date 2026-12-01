import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Cover } from '../features/cover/Cover';
import { Calendar } from '../features/calendar/Calendar';
import { SurpriseRoute } from '../features/surprise/SurpriseRoute';
import { publishedRegistry } from '../.generated/published-registry';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  return null;
}

export function App() {
  const hasPublishedDays = publishedRegistry.days.length > 0;
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <ScrollTop />
      <a className="skip-link" href="#main-content">Saltar al contenido</a>
      <div className="app-shell" id="main-content">
        <Routes>
          <Route path="/" element={<Cover />} />
          <Route path="/calendario" element={<Calendar />} />
          {hasPublishedDays ? <Route path="/dia/:day" element={<SurpriseRoute />} /> : null}
          <Route path="*" element={<Cover />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
