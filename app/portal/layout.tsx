import Link from "next/link";
import { SignOutButton } from "../components/sign-out-button";

export default function PortalLayout({ children }: LayoutProps<"/portal">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <Link href="/portal" className="text-sm font-semibold tracking-tight">
            Air Freight RFP Portal
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/portal" className="text-zinc-600 hover:text-zinc-900">
              My RFPs
            </Link>
            <Link href="/portal/rfps/new" className="text-zinc-600 hover:text-zinc-900">
              New RFP
            </Link>
            <SignOutButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
