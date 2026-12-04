import type { Taxonomy } from '../../shared/types';

export function TaxonomyPicker({ legend, items, selected, onChange }: {
  legend: string; items: Taxonomy[]; selected: number[]; onChange: (ids: number[]) => void;
}) {
  return (
    <fieldset className="picker">
      <legend>{legend}</legend>
      {items.length === 0 && <small className="muted">Aún no hay. Créalas en «Categorías y tags».</small>}
      {items.map((item) => (
        <label key={item.id} className="check">
          <input
            type="checkbox"
            checked={selected.includes(item.id)}
            onChange={(e) => onChange(e.target.checked ? [...selected, item.id] : selected.filter((id) => id !== item.id))}
          />
          {item.name}
        </label>
      ))}
    </fieldset>
  );
}
