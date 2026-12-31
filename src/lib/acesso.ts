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

export type EstadoSenha = { erro?: string; ok?: boolean };

/** Troca a senha de quem está logado. Pede a senha atual para ninguém trocar num celular esquecido aberto. */
export async function trocarSenha(_anterior: EstadoSenha, formData: FormData): Promise<EstadoSenha> {
  const atual = String(formData.get("atual") ?? "");
  const nova = String(formData.get("nova") ?? "");
  const confirmar = String(formData.get("confirmar") ?? "");

  if (!atual || !nova) return { erro: "Preencha a senha atual e a nova." };
  if (nova.length < 10) return { erro: "A senha nova precisa de pelo menos 10 caracteres." };
  if (nova !== confirmar) return { erro: "A confirmação não bate com a senha nova." };
  if (nova === atual) return { erro: "A senha nova é igual à atual." };

  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email;
  if (!email) redirect("/entrar");

  const { error: erroAtual } = await supabase.auth.signInWithPassword({ email, password: atual });
  if (erroAtual) {
    return {
      erro:
        erroAtual.code === "over_request_rate_limit"
          ? "Muitas tentativas seguidas. Espere um minutinho e tente de novo."
          : "A senha atual não confere.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) {
    return {
      erro:
        error.code === "weak_password"
          ? "Essa senha é fraca demais. Tente uma mais longa, misturando letras e números."
          : "Não deu para trocar agora. Tente de novo em instantes.",
    };
  }
  return { ok: true };
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  redirect("/entrar");
}

/** Sai da conta em todos os aparelhos (celular perdido ou roubado). Quem estiver logado em outro lugar cai no login. */
export async function sairDeTodos() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut({ scope: "global" });
  redirect("/entrar");
}
