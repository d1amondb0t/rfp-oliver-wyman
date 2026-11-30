import Link from "next/link";
import { RegisterForm } from "../components/register-form";

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-xl font-semibold">Create your account</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-500">Submit RFPs and follow our response for each lane.</p>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-zinc-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-sky-700 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
