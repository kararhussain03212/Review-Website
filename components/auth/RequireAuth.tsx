"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth/store";
import { getCurrentUser } from "@/lib/auth/service";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [checked, setChecked] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCurrentUser().then((user) => {
      if (cancelled) return;
      if (user) {
        setUser(user);
        setAuthed(true);
      } else {
        router.replace("/login");
      }
      setChecked(true);
    });
    return () => {
      cancelled = true;
    };
  }, [router, setUser]);

  if (!checked || !authed) return null;
  return <>{children}</>;
}
