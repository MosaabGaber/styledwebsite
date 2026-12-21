import { redirect } from "next/navigation";
import { hasSession } from "@/lib/admin/session";
import Dashboard from "./Dashboard";

export default async function PackingPage() {
  if (!(await hasSession())) redirect("/admin/login");
  return <Dashboard />;
}
