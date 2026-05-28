'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect, useState } from 'react'
import {
  Bold, Italic, Underline as UnderlineIcon, Link as LinkIcon,
  List, ListOrdered, Heading2, Heading3, AlignLeft, AlignCenter,
  AlignRight, Undo, Redo, Quote, Code,
} from 'lucide-react'

type Props = {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: number
}

export default function RichTextEditor({ value, onChange, placeholder = 'Commencer à écrire...', minHeight = 200 }: Props) {
  const [htmlMode, setHtmlMode] = useState(false)
  const [rawHtml, setRawHtml] = useState(value)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-blue-600 underline' } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: 'outline-none min-h-[inherit] prose prose-sm prose-gray max-w-none p-3',
      },
    },
  })

  useEffect(() => {
    if (editor && !htmlMode && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false })
    }
  }, [value, editor, htmlMode])

  const toggleHtmlMode = () => {
    if (!editor) return
    if (!htmlMode) {
      // Passage en mode HTML : on capture le contenu actuel
      setRawHtml(editor.getHTML())
    } else {
      // Retour en mode visuel : on applique le HTML saisi
      editor.commands.setContent(rawHtml, { emitUpdate: false })
      onChange(rawHtml)
    }
    setHtmlMode(v => !v)
  }

  const handleRawChange = (v: string) => {
    setRawHtml(v)
    onChange(v)
  }

  if (!editor) return null

  const ToolBtn = ({
    onClick,
    active,
    title,
    children,
  }: {
    onClick: () => void
    active?: boolean
    title: string
    children: React.ReactNode
  }) => (
    <button
      type="button"
      onMouseDown={e => { e.preventDefault(); onClick() }}
      title={title}
      className={`p-1.5 rounded transition-colors ${
        active
          ? 'bg-[#f5c200] text-black'
          : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {children}
    </button>
  )

  const handleLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('URL du lien', prev ?? 'https://')
    if (url === null) return
    if (url === '') {
      editor.chain().focus().unsetLink().run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
    }
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#f5c200]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-100 bg-gray-50">

        {!htmlMode && (
          <>
            <ToolBtn onClick={() => editor.chain().focus().undo().run()} title="Annuler">
              <Undo className="h-3.5 w-3.5" />
            </ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().redo().run()} title="Rétablir">
              <Redo className="h-3.5 w-3.5" />
            </ToolBtn>

            <span className="w-px h-4 bg-gray-200 mx-1" />

            <ToolBtn
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              active={editor.isActive('heading', { level: 2 })}
              title="Titre H2"
            >
              <Heading2 className="h-3.5 w-3.5" />
            </ToolBtn>
            <ToolBtn
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              active={editor.isActive('heading', { level: 3 })}
              title="Titre H3"
            >
              <Heading3 className="h-3.5 w-3.5" />
            </ToolBtn>

            <span className="w-px h-4 bg-gray-200 mx-1" />

            <ToolBtn
              onClick={() => editor.chain().focus().toggleBold().run()}
              active={editor.isActive('bold')}
              title="Gras"
            >
              <Bold className="h-3.5 w-3.5" />
            </ToolBtn>
            <ToolBtn
              onClick={() => editor.chain().focus().toggleItalic().run()}
              active={editor.isActive('italic')}
              title="Italique"
            >
              <Italic className="h-3.5 w-3.5" />
            </ToolBtn>
            <ToolBtn
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              active={editor.isActive('underline')}
              title="Souligné"
            >
              <UnderlineIcon className="h-3.5 w-3.5" />
            </ToolBtn>
            <ToolBtn
              onClick={handleLink}
              active={editor.isActive('link')}
              title="Lien"
            >
              <LinkIcon className="h-3.5 w-3.5" />
            </ToolBtn>

            <span className="w-px h-4 bg-gray-200 mx-1" />

            <ToolBtn
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              active={editor.isActive('bulletList')}
              title="Liste à puces"
            >
              <List className="h-3.5 w-3.5" />
            </ToolBtn>
            <ToolBtn
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              active={editor.isActive('orderedList')}
              title="Liste numérotée"
            >
              <ListOrdered className="h-3.5 w-3.5" />
            </ToolBtn>
            <ToolBtn
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              active={editor.isActive('blockquote')}
              title="Citation"
            >
              <Quote className="h-3.5 w-3.5" />
            </ToolBtn>

            <span className="w-px h-4 bg-gray-200 mx-1" />

            <ToolBtn
              onClick={() => editor.chain().focus().setTextAlign('left').run()}
              active={editor.isActive({ textAlign: 'left' })}
              title="Aligner à gauche"
            >
              <AlignLeft className="h-3.5 w-3.5" />
            </ToolBtn>
            <ToolBtn
              onClick={() => editor.chain().focus().setTextAlign('center').run()}
              active={editor.isActive({ textAlign: 'center' })}
              title="Centrer"
            >
              <AlignCenter className="h-3.5 w-3.5" />
            </ToolBtn>
            <ToolBtn
              onClick={() => editor.chain().focus().setTextAlign('right').run()}
              active={editor.isActive({ textAlign: 'right' })}
              title="Aligner à droite"
            >
              <AlignRight className="h-3.5 w-3.5" />
            </ToolBtn>

            <span className="w-px h-4 bg-gray-200 mx-1" />
          </>
        )}

        {/* Bouton bascule HTML */}
        <button
          type="button"
          onMouseDown={e => { e.preventDefault(); toggleHtmlMode() }}
          title={htmlMode ? 'Retour à l\'éditeur visuel' : 'Éditer le HTML source'}
          className={`ml-auto flex items-center gap-1 px-2 py-1 rounded text-xs font-mono font-semibold transition-colors ${
            htmlMode
              ? 'bg-[#f5c200] text-black'
              : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
          }`}
        >
          <Code className="h-3.5 w-3.5" />
          {htmlMode ? 'Visuel' : 'HTML'}
        </button>
      </div>

      {/* Zone d'édition */}
      <div style={{ minHeight }}>
        {htmlMode ? (
          <textarea
            value={rawHtml}
            onChange={e => handleRawChange(e.target.value)}
            style={{ minHeight }}
            className="w-full h-full p-3 text-xs font-mono text-gray-800 bg-gray-950 text-green-400 resize-y outline-none leading-relaxed"
            spellCheck={false}
          />
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>
    </div>
  )
}
