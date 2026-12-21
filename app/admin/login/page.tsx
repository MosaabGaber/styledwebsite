import { redirect } from "next/navigation";
import { hasSession } from "@/lib/admin/session";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  if (await hasSession()) redirect("/admin/packing");
  return (
    <div className="flex min-h-dvh items-center justify-center p-5">
      <LoginForm />
    </div>
  );
}
