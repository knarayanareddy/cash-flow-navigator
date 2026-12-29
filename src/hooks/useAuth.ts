import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ user: null, session: null, loading: true });

  useEffect(() => {
    let active = true;
    let generation = 0;

    // 1) Subscribe FIRST so we never miss an auth event.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      generation += 1;
      if (!active) return;
      setState({ user: session?.user ?? null, session, loading: false });
    });

    // 2) Hydrate the existing session, but ignore the result if an auth event
    // arrived first or the component unmounted.
    const requestGeneration = generation;
    void supabase.auth
      .getSession()
      .then(({ data: { session }, error }) => {
        if (!active || requestGeneration !== generation) return;
        if (error) {
          setState({ user: null, session: null, loading: false });
          return;
        }
        setState({ user: session?.user ?? null, session, loading: false });
      })
      .catch((error: unknown) => {
        console.error("Failed to load auth session", error);
        if (!active || requestGeneration !== generation) return;
        setState({ user: null, session: null, loading: false });
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}
