import { useEffect } from "react";

import { useLovableSession } from "@/lib/lovable-auth-phone";
import { setUser } from "@/lib/store";

/** Keeps the expense list on the signed-in person's account, or on this phone when nobody is signed in. */
export function ExpenseSync() {
  const session = useLovableSession();
  const userId = session.status === "signedIn" ? session.user.id : null;
  const settled = session.status !== "loading";
  useEffect(() => {
    if (settled) void setUser(userId);
  }, [settled, userId]);
  return null;
}
