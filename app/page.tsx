import { redirect } from "next/navigation";
import { Suspense } from "react";
import { homePathFor } from "@/server/auth/accounts";
import { getCurrentUser } from "@/server/auth/current-user";

export default function Home() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-zinc-500">Loading…</p>}>
      <RedirectHome />
    </Suspense>
  );
}

async function RedirectHome() {
  const user = await getCurrentUser();
  return redirect(user ? homePathFor(user.role) : "/login");
}
