"use client";

import { useCallback, useEffect, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/navegador";
import { aceitaPasskey, codigoDoErro, foiCancelado, nomeDoAparelho } from "@/lib/passkey";
import { botaoPrimario } from "@/components/estilos";

type Passkey = { id: string; friendly_name?: string; created_at: string; last_used_at?: string };

const dataCurta = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" })
    : "";

/** Seção da Conta: ativar a entrada com digital/rosto neste aparelho e ver/remover as ativadas */
export function Passkeys() {
  const [lista, setLista] = useState<Passkey[] | null>(null);
  const [disponivel, setDisponivel] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  const carregar = useCallback(async () => {
    const supabase = criarClienteNavegador();
    const { data, error } = await supabase.auth.passkey.list();
    setLista(error ? [] : (data ?? []));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDisponivel(aceitaPasskey());
    carregar();
  }, [carregar]);

  async function ativar() {
    setAviso(null);
    setOcupado(true);
    const supabase = criarClienteNavegador();
    const { data, error } = await supabase.auth.registerPasskey();
    if (error) {
      setOcupado(false);
      if (foiCancelado(error)) return;
      setAviso({
        tipo: "erro",
        texto:
          codigoDoErro(error) === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED"
            ? "Este aparelho já está ativado."
            : "Não deu para ativar agora. Tente de novo em instantes.",
      });
      return;
    }
    if (data?.id) await supabase.auth.passkey.update({ passkeyId: data.id, friendlyName: nomeDoAparelho() });
    await carregar();
    setOcupado(false);
    setAviso({ tipo: "ok", texto: "Pronto! Da próxima vez, é só tocar em \u201cEntrar com digital ou rosto\u201d." });
  }

  async function remover(p: Passkey) {
    if (!confirm(`Tirar a entrada com digital/rosto de "${p.friendly_name ?? "aparelho"}"?`)) return;
    setAviso(null);
    const supabase = criarClienteNavegador();
    const { error } = await supabase.auth.passkey.delete({ passkeyId: p.id });
    if (error) setAviso({ tipo: "erro", texto: "Não deu para remover agora. Tente de novo em instantes." });
    await carregar();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink-2">
        Ative uma vez em cada celular. Depois, se o login pedir, um toque e o celular confirma pela digital, pelo rosto ou
        pela senha de desbloqueio.
      </p>

      {lista && lista.length > 0 && (
        <ul className="flex flex-col divide-y divide-line-2 rounded-[18px] border border-line-2">
          {lista.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="flex flex-col">
                <span className="font-bold">{p.friendly_name ?? "Aparelho"}</span>
                <span className="text-xs text-ink-3">
                  ativado em {dataCurta(p.created_at)}
                  {p.last_used_at && ` · usado em ${dataCurta(p.last_used_at)}`}
                </span>
              </span>
              <button
                type="button"
                onClick={() => remover(p)}
                className="min-h-11 rounded-full px-3 text-sm font-extrabold text-ink-2 transition-colors hover:text-erro"
              >
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}

      {aviso && (
        <p
          role={aviso.tipo === "erro" ? "alert" : "status"}
          className={`text-sm font-medium ${aviso.tipo === "erro" ? "text-erro" : "text-ink"}`}
        >
          {aviso.texto}
        </p>
      )}

      {disponivel ? (
        <button
          type="button"
          onClick={ativar}
          disabled={ocupado}
          className={`${botaoPrimario} self-start`}
        >
          {ocupado ? "Confirmando…" : "Ativar neste aparelho"}
        </button>
      ) : (
        <p className="text-sm text-ink-2">Este navegador não aceita entrada com digital ou rosto.</p>
      )}
    </div>
  );
}
