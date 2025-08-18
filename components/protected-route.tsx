import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase/client";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        setAuthenticated(true);
      } else {
        router.replace("/login");
      }
      setLoading(false);
    };
    checkSession();
  }, [router]);

  if (loading) {
    return <div className="text-center mt-10">Carregando...</div>;
  }

  if (!authenticated) {
    return null;
  }

  return <>{children}</>;
}
