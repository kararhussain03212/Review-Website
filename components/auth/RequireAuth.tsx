"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth/store";
import { getCurrentUser } from "@/lib/auth/service";
import { fetchProfileStatus } from "@/lib/api/business";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const setUser = useAuthStore((s) => s.setUser);
  const [checked, setChecked] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const user = await getCurrentUser();
      if (cancelled) return;

      if (!user) {
        router.replace("/login");
        setChecked(true);
        return;
      }

      setUser(user);

      // Only business owners go through onboarding — employees join an
      // already-provisioned business and never see it.
      if (user.role === "owner" && pathname !== "/onboarding/business") {
        try {
          const status = await fetchProfileStatus();
          if (cancelled) return;
          if (!status.completed) {
            router.replace("/onboarding/business");
            setChecked(true);
            return;
          }
        } catch {
          // If the profile-status check fails, don't block dashboard access on it.
        }
      }

      setAuthed(true);
      setChecked(true);
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [router, setUser, pathname]);

  if (!checked || !authed) return null;
  return <>{children}</>;
}
