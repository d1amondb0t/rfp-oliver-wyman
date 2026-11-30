import Link from "next/link";
import { SignOutButton } from "../components/sign-out-button";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link href="/admin" className="text-sm font-semibold tracking-tight">
            RFP Response Team
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-xs text-zinc-500">Internal</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
