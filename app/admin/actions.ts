"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession, isAdminConfigured, isCorrectPassword } from "@/lib/admin/session";

export async function login(_previous: string | null, formData: FormData): Promise<string | null> {
  if (!isAdminConfigured()) return "Login is not set up yet. Add ADMIN_PASSWORD to the environment.";
  if (!isCorrectPassword(String(formData.get("password") ?? ""))) {
    await new Promise((resolve) => setTimeout(resolve, 1000)); // slows down guessing
    return "Wrong password. Try again.";
  }
  await createSession();
  redirect("/admin/packing");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
