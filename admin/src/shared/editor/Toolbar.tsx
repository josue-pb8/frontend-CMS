/** Barra de herramientas al estilo de un procesador de texto. */
import { useEditorState, type Editor } from '@tiptap/react';
import { useState, type ReactNode } from 'react';
import { ACCEPT } from '../media';
import { isSafeUrl, toHexColor, type Variant } from './content';
import { insertImage } from './insertImage';

type Asking = 'link' | 'image' | null;

const IDLE = {
  bold: false, italic: false, underline: false, strike: false, highlight: false, bullet: false, ordered: false,
  quote: false, code: false, link: false, table: false, block: 0, align: 'left' as 'left' | 'center' | 'right' | 'justify', color: '#f4f4f5', words: 0,
};

export function Toolbar({ editor, variant, onFiles }: { editor: Editor; variant: Variant; onFiles: (files: File[]) => boolean }) {
  const [asking, setAsking] = useState<Asking>(null);
  const [url, setUrl] = useState('');
  const full = variant === 'full';

  const on = useEditorState({
    editor,
    // al remontarse (StrictMode, cambiar de pantalla) puede llamarse sobre un editor ya destruido
    selector: ({ editor: e }) => (e.isDestroyed ? IDLE : {
      bold: e.isActive('bold'), italic: e.isActive('italic'), underline: e.isActive('underline'), strike: e.isActive('strike'),
      highlight: e.isActive('highlight'), bullet: e.isActive('bulletList'), ordered: e.isActive('orderedList'),
      quote: e.isActive('blockquote'), code: e.isActive('codeBlock'), link: e.isActive('link'), table: e.isActive('table'),
      block: [1, 2, 3].find((level) => e.isActive('heading', { level: level + 1 })) ?? 0,
      align: (['center', 'right', 'justify'] as const).find((a) => e.isActive({ textAlign: a })) ?? 'left',
      color: toHexColor(e.getAttributes('textStyle').color as string | undefined),
      words: e.getText().split(/\s+/).filter(Boolean).length,
    }),
  });

  const chain = () => editor.chain().focus();
  const button = (label: string, content: ReactNode, run: () => void, active?: boolean, disabled?: boolean) => (
    <button
      type="button"
      className="tool"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // el clic no debe quitar la selección del texto
      onClick={run}
    >
      {content}
    </button>
  );

  function apply() {
    const value = url.trim();
    if (asking === 'link') {
      if (!value) chain().extendMarkRange('link').unsetLink().run();
      else if (isSafeUrl(value)) {
        if (editor.state.selection.empty && !on.link) chain().insertContent({ type: 'text', text: value, marks: [{ type: 'link', attrs: { href: value } }] }).run();
        else chain().extendMarkRange('link').setLink({ href: value }).run();
      } else return;
    } else if (isSafeUrl(value, true)) insertImage(editor, value);
    else return;
    setAsking(null);
  }

  const ask = (what: Exclude<Asking, null>) => {
    setUrl(what === 'link' ? ((editor.getAttributes('link').href as string | undefined) ?? '') : '');
    setAsking(asking === what ? null : what);
  };

  return (
    <div className="toolbar" role="toolbar" aria-label="Formato del texto">
      <div className="tool-group">
        {button('Deshacer', '↶', () => chain().undo().run())}
        {button('Rehacer', '↷', () => chain().redo().run())}
      </div>
      {full && (
        <select
          className="tool-select"
          aria-label="Estilo de párrafo"
          value={on.block}
          onChange={(e) => {
            const level = Number(e.target.value);
            if (level === 0) chain().setParagraph().run();
            else chain().setHeading({ level: (level + 1) as 2 | 3 | 4 }).run();
          }}
        >
          <option value={0}>Párrafo</option>
          <option value={1}>Título 1</option>
          <option value={2}>Título 2</option>
          <option value={3}>Título 3</option>
        </select>
      )}
      <div className="tool-group">
        {button('Negrita', <b>N</b>, () => chain().toggleBold().run(), on.bold)}
        {button('Cursiva', <i>K</i>, () => chain().toggleItalic().run(), on.italic)}
        {button('Subrayado', <u>S</u>, () => chain().toggleUnderline().run(), on.underline)}
        {button('Tachado', <s>T</s>, () => chain().toggleStrike().run(), on.strike)}
        {full && button('Resaltar', '🖍', () => chain().toggleHighlight().run(), on.highlight)}
        {full && (
          <input type="color" className="tool tool-color" aria-label="Color del texto" title="Color del texto" value={on.color} onChange={(e) => chain().setColor(e.target.value).run()} />
        )}
      </div>
      <div className="tool-group">
        {button('Alinear a la izquierda', '⇤', () => chain().setTextAlign('left').run(), on.align === 'left')}
        {button('Centrar', '↔', () => chain().setTextAlign('center').run(), on.align === 'center')}
        {button('Alinear a la derecha', '⇥', () => chain().setTextAlign('right').run(), on.align === 'right')}
        {button('Justificar', '☰', () => chain().setTextAlign('justify').run(), on.align === 'justify')}
      </div>
      <div className="tool-group">
        {button('Lista con viñetas', '•', () => chain().toggleBulletList().run(), on.bullet)}
        {button('Lista numerada', '1.', () => chain().toggleOrderedList().run(), on.ordered)}
        {full && button('Cita', '❝', () => chain().toggleBlockquote().run(), on.quote)}
        {full && button('Bloque de código', '</>', () => chain().toggleCodeBlock().run(), on.code)}
      </div>
      <div className="tool-group">
        {button('Enlace', '🔗', () => ask('link'), on.link)}
        {full && button('Imagen', '🖼', () => ask('image'))}
        {full && button('Insertar tabla', '▦', () => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(), false, on.table)}
        {full && button('Línea separadora', '―', () => chain().setHorizontalRule().run())}
        {button('Quitar formato', '⌫', () => chain().unsetAllMarks().clearNodes().run())}
      </div>
      {on.table && (
        <div className="tool-group" aria-label="Tabla">
          {button('Añadir fila', '+ fila', () => chain().addRowAfter().run())}
          {button('Quitar fila', '− fila', () => chain().deleteRow().run())}
          {button('Añadir columna', '+ col', () => chain().addColumnAfter().run())}
          {button('Quitar columna', '− col', () => chain().deleteColumn().run())}
          {button('Eliminar tabla', '✕ tabla', () => chain().deleteTable().run())}
        </div>
      )}
      <span className="tool-count">{on.words} {on.words === 1 ? 'palabra' : 'palabras'}</span>

      {asking && (
        <div className="tool-url">
          <input
            autoFocus
            aria-label={asking === 'link' ? 'Dirección del enlace' : 'Dirección de la imagen'}
            placeholder={asking === 'link' ? 'https://… (vacío = quitar el enlace)' : 'https://… o /img/foto.jpg'}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              // Enter no debe enviar el formulario que contiene al editor
              if (e.key === 'Enter') { e.preventDefault(); apply(); }
              if (e.key === 'Escape') { e.preventDefault(); setAsking(null); }
            }}
          />
          <button type="button" className="btn" onClick={apply}>Aplicar</button>
          {asking === 'image' && (
            <label className="btn file-btn">
              Subir desde tu equipo
              <input
                type="file"
                accept={ACCEPT}
                aria-label="Subir imagen desde tu equipo"
                onChange={(e) => {
                  onFiles([...(e.target.files ?? [])]);
                  setAsking(null);
                }}
              />
            </label>
          )}
          <button type="button" className="btn" onClick={() => setAsking(null)}>Cancelar</button>
        </div>
      )}
    </div>
  );
}
