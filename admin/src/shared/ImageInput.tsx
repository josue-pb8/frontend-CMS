import { useId, useState, type ChangeEvent } from 'react';
import { ACCEPT, mediaUrl, uploadImage, type Uploaded } from './media';
import { ErrorNote } from './ui';

/** Campo de imagen: subir un archivo del equipo o escribir una dirección. */
export function ImageInput({ label, value, onChange, hint, required, disabled }: {
  label: string; value: string; onChange: (url: string, uploaded?: Uploaded) => void; hint?: string; required?: boolean; disabled?: boolean;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const visible = value.startsWith('/media/') || value.startsWith('https://');

  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const uploaded = await uploadImage(file);
      onChange(uploaded.url, uploaded);
    } catch (e) {
      setError(e as Error);
    } finally {
      setBusy(false);
      input.value = ''; // permite volver a elegir el mismo archivo
    }
  }

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {visible && <img className="thumb" src={mediaUrl(value)} alt="Vista de la imagen elegida" />}
      <input id={id} type="text" value={value} required={required} disabled={disabled} maxLength={500} onChange={(e) => onChange(e.target.value)} />
      <div className="actions">
        <label className={`btn file-btn${disabled || busy ? ' is-disabled' : ''}`}>
          {busy ? 'Subiendo…' : 'Subir imagen'}
          <input type="file" accept={ACCEPT} aria-label={`Subir ${label}`} disabled={disabled || busy} onChange={pick} />
        </label>
        {value && !disabled && <button type="button" className="btn" onClick={() => onChange('')}>Quitar</button>}
      </div>
      {hint && <small>{hint}</small>}
      <ErrorNote error={error} />
    </div>
  );
}
