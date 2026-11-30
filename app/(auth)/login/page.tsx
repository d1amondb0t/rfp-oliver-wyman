import Link from "next/link";
import { LoginForm } from "../components/login-form";

export default function LoginPage() {
  return (
    <>
      <h1 className="text-xl font-semibold">Log in</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-500">Shippers and the RFP Response Team sign in here.</p>
      <LoginForm />
      <p className="mt-6 text-center text-sm text-zinc-600">
        New shipper?{" "}
        <Link href="/register" className="font-medium text-sky-700 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
