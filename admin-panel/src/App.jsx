import { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import useThemeStore from './store/themeStore';

// Layout
import AdminLayout from './layouts/AdminLayout';

// Public Business SaaS & Authentication
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';

// Admin Console Pages
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import LabTests from './pages/LabTests';
import Samples from './pages/Samples';
import LabAssistants from './pages/LabAssistants';
import Tickets from './pages/Tickets';
import SystemLogs from './pages/SystemLogs';
import Settings from './pages/Settings';
import AIAnalytics from './pages/AIAnalytics';
import Alerts from './pages/Alerts';
import Payments from './pages/Payments';
import Analytics from './pages/Analytics';
import Notifications from './pages/Notifications';
import Reports from './pages/Reports';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Roles from './pages/Roles';
import AuditLogs from './pages/AuditLogs';
import ErrorMonitoring from './pages/ErrorMonitoring';
import KitchenKDS from './pages/KitchenKDS';
import ClinicalSurveillance from './pages/ClinicalSurveillance';

function App() {
  const initTheme = useThemeStore((state) => state.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <Router>
      <Routes>
        {/* Public Business SaaS Website (Light Theme Only) */}
        <Route path="/" element={<LandingPage />} />

        {/* Mounted Admin Command Login */}
        <Route path="/login" element={<Login />} />

        {/* Protected Admin Console Routes */}
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<Users />} />
          <Route path="/tests" element={<LabTests />} />
          <Route path="/samples" element={<Samples />} />
          <Route path="/assistants" element={<LabAssistants />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/reports" element={<Reports />} />

          <Route path="/ai-analytics" element={<AIAnalytics />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/kitchen-kds" element={<KitchenKDS />} />
          <Route path="/clinical-surveillance" element={<ClinicalSurveillance />} />

          <Route path="/payments" element={<Payments />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/notifications" element={<Notifications />} />

          <Route path="/roles" element={<Roles />} />
          <Route path="/audit" element={<AuditLogs />} />
          <Route path="/error-monitoring" element={<ErrorMonitoring />} />
          <Route path="/logs" element={<SystemLogs />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
