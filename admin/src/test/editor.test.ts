import { Editor } from '@tiptap/core';
import { Image } from '@tiptap/extension-image';
import StarterKit from '@tiptap/starter-kit';
import { describe, expect, it } from 'vitest';
import { insertImage } from '../shared/editor/insertImage';

describe('imágenes en el editor', () => {
  it('insertar varias seguidas conserva todas, en orden, y el texto seleccionado', () => {
    const editor = new Editor({ extensions: [StarterKit, Image], content: '<p>hola</p>' });
    insertImage(editor, '/media/uno.png');
    insertImage(editor, '/media/dos.png');
    editor.commands.selectAll();
    insertImage(editor, '/media/tres.png');
    const html = editor.getHTML();
    expect([...html.matchAll(/\/media\/(\w+)\.png/g)].map((m) => m[1])).toEqual(['uno', 'dos', 'tres']);
    expect(html).toContain('hola');
    editor.destroy();
  });
});
