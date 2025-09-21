import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './components/HomePage.jsx';
import Navbar from './home/Nav.jsx';
import Register from './loginRegister/register.jsx';
import Login from './loginRegister/Login.jsx';
import ProblemList from './problems/ProblemList.jsx';
import ProblemForm from './problems/ProblemForm.jsx';
import ProblemDetail from './problems/ProblemDetail.jsx';
import StaffDashboard from './staff/StaffDashboard';
import AdminDashboard from './admin/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/register" element={<Register />} />
            <Route path="/signup" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/problems" element={
              <ProtectedRoute>
                <ProblemList />
              </ProtectedRoute>
            } />
            <Route path="/problems/new" element={
              <ProtectedRoute>
                <ProblemForm />
              </ProtectedRoute>
            } />
            <Route path="/problems/:id" element={
              <ProtectedRoute>
                <ProblemDetail />
              </ProtectedRoute>
            } />
            <Route path="/staff/dashboard" element={
              <ProtectedRoute>
                <StaffDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/dashboard" element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

