export function Numero({ valor, rotulo, destaque }: { valor: string; rotulo: string; destaque?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-0.5 border-line not-last:border-r">
      <span className={`font-display text-[26px] leading-tight ${destaque ? "text-accent-text" : ""}`}>{valor}</span>
      <span className="text-xs text-ink-2">{rotulo}</span>
    </div>
  );
}
