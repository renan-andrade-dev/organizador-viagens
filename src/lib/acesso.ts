"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "./supabase/servidor";

export type EstadoEntrar = { erro?: string; email?: string };

/** Só aceita caminhos internos (evita mandar para outro site depois do login) */
function destinoSeguro(valor: FormDataEntryValue | null) {
  const para = typeof valor === "string" ? valor : "";
  return para.startsWith("/") && !para.startsWith("//") && !para.startsWith("/\\") ? para : "/";
}

export async function entrar(_anterior: EstadoEntrar, formData: FormData): Promise<EstadoEntrar> {
  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");

  if (!email || !senha) {
    return { erro: "Preencha o e-mail e a senha.", email };
  }

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });

  if (error) {
    const erro =
      error.code === "invalid_credentials"
        ? "E-mail ou senha não conferem."
        : error.code === "over_request_rate_limit"
          ? "Muitas tentativas seguidas. Espere um minutinho e tente de novo."
          : "Não deu para entrar agora. Tente de novo em instantes.";
    return { erro, email };
  }

  redirect(destinoSeguro(formData.get("para")));
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  redirect("/entrar");
}
