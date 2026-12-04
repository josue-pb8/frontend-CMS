/** Editor visual («lo que ves es lo que se publica») para cualquier texto largo del panel. */
import { Highlight } from '@tiptap/extension-highlight';
import { Image } from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import { TextAlign } from '@tiptap/extension-text-align';
import { Color, TextStyle } from '@tiptap/extension-text-style';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useId, useState } from 'react';
import { mediaUrl, uploadImage } from '../media';
import { useToast } from '../ui';
import { toEditorHtml, type Variant } from './content';
import { insertImage } from './insertImage';
import { Toolbar } from './Toolbar';

/** Guarda la ruta relativa (/media/…) pero la muestra desde el CMS. */
const MediaImage = Image.extend({
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement('img');
      dom.src = mediaUrl(node.attrs.src as string);
      dom.alt = (node.attrs.alt as string | null) ?? '';
      return { dom };
    };
  },
});

const images = (files: FileList | undefined) => [...(files ?? [])].filter((f) => f.type.startsWith('image/'));

export interface RichEditorProps {
  label: string;
  value: string;
  onChange: (html: string) => void;
  variant?: Variant;
  disabled?: boolean;
  hint?: string;
}

export default function RichEditor({ label, value, onChange, variant = 'simple', disabled = false, hint }: RichEditorProps) {
  const labelId = useId();
  const toast = useToast();
  const full = variant === 'full';
  // El contenido inicial se toma una sola vez: escribir no debe reiniciar el editor
  const [initial] = useState(() => toEditorHtml(value, variant));
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TextStyle,
      Color,
      Highlight,
      MediaImage,
      TableKit,
    ],
    content: initial,
    editable: !disabled,
    editorProps: {
      // arrastrar o pegar una imagen la sube, como en un procesador de texto
      handlePaste: (_view, event) => insertFiles(images(event.clipboardData?.files)),
      handleDrop: (_view, event) => insertFiles(images((event as DragEvent).dataTransfer?.files)),
      attributes: { class: `rich-area prose rich-${variant}`, role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': labelId },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
  });

  function insertFiles(files: File[]): boolean {
    if (!full || disabled || files.length === 0) return false;
    for (const file of files) {
      uploadImage(file)
        .then(({ url }) => editor && insertImage(editor, url, file.name.replace(/\.[^.]+$/, '')))
        .catch((e: Error) => toast(e.message, 'bad'));
    }
    return true;
  }

  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);

  return (
    <div className="field">
      <span className="field-label" id={labelId}>{label}</span>
      <div className="rich">
        {editor && !disabled && <Toolbar editor={editor} variant={variant} onFiles={insertFiles} />}
        <EditorContent editor={editor} />
      </div>
      {hint && <small>{hint}</small>}
    </div>
  );
}
