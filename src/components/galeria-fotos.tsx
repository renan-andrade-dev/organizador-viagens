"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { Foto } from "@/lib/fotos";
import type { ItemTipo } from "@/lib/types";
import { buscarFotoDoLugar, definirCapa, excluirFoto, registrarFoto, removerCapa, removerFotoDoLugar, trocarFotoDoLugar } from "@/lib/fotos-acoes";
import { prepararFoto } from "@/lib/imagem";
import { criarClienteNavegador } from "@/lib/supabase/navegador";
import { botaoPequeno } from "./estilos";

const LIMITE_POR_VEZ = 20;

export function GaleriaFotos({
  itemId,
  fotos,
  capaFotoId,
  fotoDoLugar,
  tipo,
}: {
  itemId: string;
  fotos: Foto[];
  capaFotoId?: string;
  /** Foto da Wikipedia em uso (ou disponível para buscar) */
  fotoDoLugar?: { url: string; credito?: string };
  /** Esporte usa uma foto da modalidade e evento, a de quem se apresenta; os outros, a do lugar */
  tipo: ItemTipo;
}) {
  const de = tipo === "esporte" ? "do esporte" : tipo === "evento" ? "do evento" : "do lugar";
  const router = useRouter();
  const janela = useRef<HTMLDialogElement>(null);
  const [aberta, setAberta] = useState(0);
  const [envio, setEnvio] = useState<{ feitas: number; total: number }>();
  const [aviso, setAviso] = useState<string>();
  const [ocupado, iniciar] = useTransition();

  async function enviar(arquivos: FileList) {
    const lista = [...arquivos].slice(0, LIMITE_POR_VEZ);
    const supabase = criarClienteNavegador();
    let falhas = 0;
    setAviso(arquivos.length > LIMITE_POR_VEZ ? `Enviando as ${LIMITE_POR_VEZ} primeiras; mande o resto em seguida.` : undefined);
    setEnvio({ feitas: 0, total: lista.length });

    for (const [i, arquivo] of lista.entries()) {
      try {
        const { grande, pequena } = await prepararFoto(arquivo);
        const base = `${itemId}/${crypto.randomUUID()}`;
        const opcoes = { contentType: "image/jpeg", cacheControl: "31536000" };
        const [a, b] = await Promise.all([
          supabase.storage.from("fotos").upload(`${base}.jpg`, grande.arquivo, opcoes),
          supabase.storage.from("fotos").upload(`${base}_p.jpg`, pequena.arquivo, opcoes),
        ]);
        if (a.error || b.error) {
          // Subiu só metade: não deixa arquivo perdido no Storage
          await supabase.storage.from("fotos").remove([`${base}.jpg`, `${base}_p.jpg`]);
          throw a.error ?? b.error;
        }
        const r = await registrarFoto(itemId, { caminho: `${base}.jpg`, largura: grande.largura, altura: grande.altura });
        if (r.erro) throw new Error(r.erro);
      } catch {
        falhas++;
      }
      setEnvio({ feitas: i + 1, total: lista.length });
    }

    setEnvio(undefined);
    if (falhas) {
      setAviso(
        falhas === lista.length
          ? "Não deu para enviar. Confira a internet e se o arquivo é mesmo uma foto."
          : `${falhas} ${falhas === 1 ? "foto não subiu" : "fotos não subiram"}. Tente de novo com ${falhas === 1 ? "ela" : "elas"}.`,
      );
    }
    router.refresh();
  }

  function acao(executar: () => Promise<{ erro?: string }>, depois?: () => void) {
    setAviso(undefined);
    iniciar(async () => {
      const r = await executar();
      if (r.erro) return setAviso(r.erro);
      depois?.();
      router.refresh();
    });
  }

  function abrir(indice: number) {
    setAviso(undefined);
    setAberta(indice);
    janela.current?.showModal();
  }

  const atual = fotos[Math.min(aberta, fotos.length - 1)];
  const mudar = (passo: number) => setAberta((i) => (i + passo + fotos.length) % fotos.length);

  return (
    <section data-enviando={envio ? "" : undefined} className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl">
          Fotos {fotos.length > 0 && <span className="font-sans text-[13px] text-ink-2">{fotos.length}</span>}
        </h2>
      </div>

      <ul className="grid grid-cols-3 gap-2">
        {fotos.map((f, i) => (
          <li key={f.id} className="relative">
            <button type="button" onClick={() => abrir(i)} aria-label={`Abrir foto ${i + 1} de ${fotos.length}`} className="pressionavel block w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.miniatura} alt="" loading="lazy" className="aspect-square w-full rounded-2xl bg-surface-2 object-cover" />
            </button>
            {f.id === capaFotoId && (
              <span className="pointer-events-none absolute left-1.5 top-1.5 rounded-full bg-surface px-2 py-0.5 text-[11px] font-extrabold text-ink">capa</span>
            )}
          </li>
        ))}

        <li>
          <label
            className={`pressionavel flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-accent bg-surface text-center text-link transition-colors hover:bg-plan has-focus-visible:outline-2 has-focus-visible:outline-link ${
              envio ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              disabled={Boolean(envio)}
              onChange={(e) => {
                if (e.target.files?.length) void enviar(e.target.files);
                e.target.value = "";
              }}
            />
            {envio ? (
              <span className="px-1 text-[13px] font-extrabold">
                Enviando
                <br />
                {envio.feitas} de {envio.total}
              </span>
            ) : (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span className="text-[13px] font-extrabold">{fotos.length ? "Mais fotos" : "Adicionar fotos"}</span>
              </>
            )}
          </label>
        </li>
      </ul>

      {aviso && (
        <p role="status" className="text-sm text-ink-2">
          {aviso}
        </p>
      )}

      {/* Foto do lugar (Wikipedia): capa de quem ainda não tem foto própria como capa */}
      {!capaFotoId &&
        (fotoDoLugar ? (
          <div className="flex flex-col gap-2.5">
            <p className="text-[13px] text-ink-2">
              A capa é uma foto {de}, da{" "}
              {fotoDoLugar.credito ? (
                <a href={fotoDoLugar.credito} target="_blank" rel="noopener noreferrer">
                  Wikipedia
                </a>
              ) : (
                "Wikipedia"
              )}
              .{fotos.length > 0 && " Para usar uma de vocês, abra a foto e toque em “Usar como capa”."}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={ocupado} onClick={() => acao(() => trocarFotoDoLugar(itemId))} className={botaoPequeno}>
                {ocupado ? "Um instante…" : "Trocar foto"}
              </button>
              <button type="button" disabled={ocupado} onClick={() => acao(() => removerFotoDoLugar(itemId))} className={botaoPequeno}>
                Tirar foto
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={ocupado}
            onClick={() => acao(() => buscarFotoDoLugar(itemId))}
            className={botaoPequeno}
          >
            {ocupado ? "Procurando…" : `Usar uma foto ${de} como capa`}
          </button>
        ))}

      {/* Foto em tela cheia */}
      <dialog
        ref={janela}
        aria-label="Foto ampliada"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") mudar(-1);
          if (e.key === "ArrowRight") mudar(1);
        }}
        className="visor m-0 h-dvh max-h-none w-screen max-w-none bg-[#141216] p-0 text-white backdrop:bg-[#141216]"
      >
        {atual && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
              <span className="px-2 text-sm font-semibold">
                {Math.min(aberta, fotos.length - 1) + 1} de {fotos.length}
              </span>
              <button type="button" onClick={() => janela.current?.close()} aria-label="Fechar" className="flex size-11 items-center justify-center rounded-full hover:bg-white/10">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={atual.id} src={atual.url} alt="" className="max-h-full max-w-full object-contain" />
              {fotos.length > 1 && (
                <>
                  <button type="button" onClick={() => mudar(-1)} aria-label="Foto anterior" className="absolute left-1 flex size-12 items-center justify-center rounded-full bg-black/40 hover:bg-black/60">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                  <button type="button" onClick={() => mudar(1)} aria-label="Próxima foto" className="absolute right-1 flex size-12 items-center justify-center rounded-full bg-black/40 hover:bg-black/60">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </button>
                </>
              )}
            </div>

            {/* Repete o aviso aqui: o da página fica escondido atrás da foto */}
            {aviso && (
              <p role="alert" className="px-4 pt-3 text-center text-sm">
                {aviso}
              </p>
            )}

            <div className="flex items-center justify-center gap-2 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
              {atual.id === capaFotoId ? (
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => acao(() => removerCapa(itemId))}
                  className="min-h-11 rounded-full border border-white/40 px-4 text-sm font-bold disabled:opacity-60"
                >
                  Tirar da capa
                </button>
              ) : (
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => acao(() => definirCapa(itemId, atual.id))}
                  className="min-h-11 rounded-full bg-white px-4 text-sm font-bold text-black disabled:opacity-60"
                >
                  Usar como capa
                </button>
              )}
              <button
                type="button"
                disabled={ocupado}
                onClick={() => {
                  if (!window.confirm("Apagar esta foto? Não tem como desfazer.")) return;
                  acao(
                    () => excluirFoto(atual.id),
                    () => (fotos.length <= 1 ? janela.current?.close() : setAberta((i) => Math.max(0, Math.min(i, fotos.length - 2)))),
                  );
                }}
                className="min-h-11 rounded-full border border-white/40 px-4 text-sm font-bold disabled:opacity-60"
              >
                Apagar
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
