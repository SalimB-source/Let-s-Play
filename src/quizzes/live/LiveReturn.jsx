import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { takeLiveReturn } from './returnPath';

/** Ramène dans la room un joueur parti se connecter (voir `returnPath.js`). */
export default function LiveReturn() {
  const { user, isDemo } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const ready = Boolean(user) && !isDemo && (pathname === '/auth' || pathname === '/register');
  useEffect(() => {
    if (!ready) return;
    const path = takeLiveReturn();
    if (path) navigate(path, { replace: true });
  }, [ready, navigate]);
  return null;
}
