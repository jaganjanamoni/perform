import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StartupChecker } from './components/StartupChecker';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import AddPatient from './pages/AddPatient';
import EditPatient from './pages/EditPatient';
import PatientDetails from './pages/PatientDetails';
import Settings from './pages/Settings';
import Layout from './components/layout/Layout';

function App() {
  return (
    <ErrorBoundary>
      <StartupChecker>
        <AuthProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Layout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="patients" element={<Patients />} />
                <Route path="patients/add" element={<AddPatient />} />
                <Route path="patients/:id/edit" element={<EditPatient />} />
                <Route path="patients/:id" element={<PatientDetails />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Routes>
          </Router>
        </AuthProvider>
      </StartupChecker>
    </ErrorBoundary>
  );
}

export default App;
