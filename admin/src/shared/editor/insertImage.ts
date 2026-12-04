import type { Editor } from '@tiptap/react';

/**
 * Inserta una imagen sin reemplazar nada. Tras insertar una, esa imagen queda seleccionada:
 * con `setImage` la siguiente la sustituía, así que se coloca siempre detrás de la selección.
 */
export const insertImage = (editor: Editor, src: string, alt = '') =>
  editor.chain().focus().insertContentAt(editor.state.selection.to, { type: 'image', attrs: { src, alt } }).run();
