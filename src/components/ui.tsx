export function Cartao({
  titulo,
  descricao,
  acoes,
  children,
  className = "",
  id,
}: {
  titulo: string;
  descricao?: string;
  acoes?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const tituloId = id ? `${id}-titulo` : undefined;
  return (
    <section aria-labelledby={tituloId} className={`rounded-xl border border-stone-200 bg-white p-4 sm:p-5 ${className}`}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id={tituloId} className="text-base font-semibold tracking-tight">
            {titulo}
          </h2>
          {descricao && <p className="text-sm text-stone-600">{descricao}</p>}
        </div>
        {acoes}
      </div>
      {children}
    </section>
  );
}

export const estiloCampo =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm shadow-xs focus:border-marca focus:outline-none focus:ring-2 focus:ring-marca/30 aria-invalid:border-red-600";

export const estiloBotao =
  "inline-flex items-center justify-center gap-2 rounded-md bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-escura disabled:cursor-not-allowed disabled:opacity-60";

export const estiloBotaoSecundario =
  "inline-flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60";

export function Erro({ id, children }: { id: string; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs text-red-700">
      {children}
    </p>
  );
}
