import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAppContext } from './store/AppContext';

// Mock imports until they are created
import AuthGateway from './pages/Auth/AuthGateway';
import MaidDashboard from './pages/Maid/MaidDashboard';
import UserDashboard from './pages/User/UserDashboard';
import VerifyAadhaar from './pages/Maid/VerifyAadhaar';
import MaidSetup from './pages/Maid/MaidSetup';

const ProtectedRoute = ({ children, allowedRole, requireVerification = true }) => {
  const { currentUser, role } = useAppContext();
  
  if (!currentUser) return <Navigate to="/auth" />;
  if (allowedRole && role !== allowedRole) return <Navigate to="/" />;
  
  // Maid specific checks
  if (role === 'maid') {
    if (currentUser.isSuspended && window.location.pathname !== '/verify') {
       return <Navigate to="/verify" />;
    }
    if (requireVerification && !currentUser.isVerified && window.location.pathname !== '/verify') {
      return <Navigate to="/verify" />;
    }
    if (requireVerification && currentUser.isVerified && !currentUser.setupComplete && window.location.pathname !== '/maid/setup') {
      return <Navigate to="/maid/setup" />;
    }
  }

  return children;
};

function App() {
  const { currentUser, role } = useAppContext();

  return (
    <Router>
      <div className="container">
        <Routes>
          <Route path="/auth" element={!currentUser ? <AuthGateway /> : <Navigate to="/" />} />
          
          <Route path="/" element={
            !currentUser ? <Navigate to="/auth" /> : 
            role === 'maid' ? <Navigate to="/maid/dashboard" /> : <Navigate to="/user/dashboard" />
          } />

          {/* Maid Routes */}
          <Route path="/verify" element={
            <ProtectedRoute allowedRole="maid" requireVerification={false}>
              <VerifyAadhaar />
            </ProtectedRoute>
          } />

          <Route path="/maid/setup" element={
             <ProtectedRoute allowedRole="maid">
               <MaidSetup />
             </ProtectedRoute>
          } />
          
          <Route path="/maid/dashboard" element={
             <ProtectedRoute allowedRole="maid">
               <MaidDashboard />
             </ProtectedRoute>
          } />

          {/* User Routes */}
          <Route path="/user/dashboard" element={
             <ProtectedRoute allowedRole="user">
               <UserDashboard />
             </ProtectedRoute>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
