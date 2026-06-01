import { useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase';

const ADMIN_AUTH_KEY = 'admin-authenticated';

type AdminUser = {
  id: 'admin';
  email: 'oliadmin';
};

export function useAuth() {
  const [user, setUser] = useState<User | AdminUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      const {
        data: { session: currentSession },
      } = await supabase.auth.getSession();

      const adminAuthenticated = await AsyncStorage.getItem(ADMIN_AUTH_KEY);

      if (!mounted) {
        return;
      }

      if (currentSession) {
        setSession(currentSession);
        setUser(currentSession.user);
      } else if (adminAuthenticated === 'true') {
        setSession(null);
        setUser({ id: 'admin', email: 'oliadmin' });
      } else {
        setSession(null);
        setUser(null);
      }

      setLoading(false);
    }

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, authSession) => {
      if (!mounted) {
        return;
      }

      if (authSession) {
        setSession(authSession);
        setUser(authSession.user);
        setLoading(false);
        return;
      }

      AsyncStorage.getItem(ADMIN_AUTH_KEY).then((adminAuthenticated) => {
        if (!mounted) {
          return;
        }

        if (adminAuthenticated === 'true') {
          setSession(null);
          setUser({ id: 'admin', email: 'oliadmin' });
        } else {
          setSession(null);
          setUser(null);
        }

        setLoading(false);
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return { user, session, loading };
}
