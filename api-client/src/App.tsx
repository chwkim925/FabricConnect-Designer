import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PersistGate } from 'redux-persist/integration/react';
import { RootState, AppDispatch, persistor } from './store/store';
import { initializeAuth } from './store/authSlice';
import { LoginForm } from './components/Auth/LoginForm';
import { Dashboard } from './pages/Dashboard';
import { TokenConfirmation } from './pages/TokenConfirmation';
import { Box, CircularProgress } from '@mui/material';

function AppContent() {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const auth = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (auth?.tokens?.accessToken && auth?.tokenExpiresAt && auth?.user) {
      const isExpired = Date.now() > auth.tokenExpiresAt;

      if (!isExpired && !isAuthenticated) {
        dispatch(initializeAuth({
          user: auth.user,
          tokens: auth.tokens,
          expiresAt: auth.tokenExpiresAt
        }));
      }
    }
  }, [dispatch, auth, isAuthenticated]);

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginForm />}
      />
      <Route
        path="/token-confirm"
        element={<TokenConfirmation />}
      />
      <Route
        path="/dashboard"
        element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/"
        element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
      />
      <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <PersistGate
        loading={
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100vh'
            }}
          >
            <CircularProgress />
          </Box>
        }
        persistor={persistor}
      >
        <AppContent />
      </PersistGate>
    </BrowserRouter>
  );
}

export default App;
