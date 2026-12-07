export function CatalogEmptyState({ onReset, empty = false }: { onReset: () => void; empty?: boolean }) {
  return (
    <div className="space-y-2 py-8 text-center text-sm">
      <p role="status">{empty ? "O compêndio desta campanha ainda está vazio." : "Nenhum resultado para os filtros selecionados."}</p>
      {!empty && <button type="button" onClick={onReset}
        className="min-h-11 rounded-md border border-current px-3 font-medium hover:underline">
        Limpar filtros e busca
      </button>}
    </div>
  );
}
