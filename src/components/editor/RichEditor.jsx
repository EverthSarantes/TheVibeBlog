import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";

// Custom Image extension that preserves data-image-id and data-image-name
const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      'data-image-id': {
        default: null,
        parseHTML: element => element.getAttribute('data-image-id'),
        renderHTML: attributes => {
          if (!attributes['data-image-id']) return {};
          return { 'data-image-id': attributes['data-image-id'] };
        },
      },
      'data-image-name': {
        default: null,
        parseHTML: element => element.getAttribute('data-image-name'),
        renderHTML: attributes => {
          if (!attributes['data-image-name']) return {};
          return { 'data-image-name': attributes['data-image-name'] };
        },
      },
    };
  },
});
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { useEffect, useRef, useState } from "react";
import { uploadImage } from "../../lib/imageUpload";
import { saveImage } from "../../lib/firestore";
import ImageLibraryPicker from "../ui/ImageLibraryPicker";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Code, ImageIcon, Link as LinkIcon, AlignLeft, AlignCenter, AlignRight,
  Undo, Redo, Upload, Code as CodeIcon, Eye,
} from "lucide-react";

export default function RichEditor({ content, onChange, placeholder }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: false, underline: false }),
      Underline,
      CustomImage.configure({ inline: false, allowBase64: true }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: placeholder || "Write your story..." }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: content || "",
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== undefined && editor.getHTML() !== content) {
      editor.commands.setContent(content, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  if (!editor) return null;

  const ToolbarButton = ({ onClick, active, children, title }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-2 rounded-md hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors ${active ? "bg-ink-200 dark:bg-ink-700 text-ink-900 dark:text-white" : "text-ink-600 dark:text-ink-400"}`}
    >
      {children}
    </button>
  );

  const fileInputRef = useRef(null);
  const [showSource, setShowSource] = useState(false);
  const [sourceHtml, setSourceHtml] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);

  const addImage = () => {
    const url = window.prompt("Image URL (or use the upload button)");
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await uploadImage(file);
      const id = await saveImage(dataUrl, file.name);
      editor.commands.insertContent({
        type: 'image',
        attrs: {
          src: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
          alt: file.name,
          'data-image-id': id,
          'data-image-name': file.name,
        },
      });
    } catch (err) {
      window.alert(err.message || "Upload failed");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const addLink = () => {
    const url = window.prompt("URL");
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  const toggleSource = () => {
    if (!showSource) {
      setSourceHtml(editor.getHTML());
    } else {
      editor.commands.setContent(sourceHtml, false);
      onChange?.(sourceHtml);
    }
    setShowSource(!showSource);
  };

  const handleSourceChange = (e) => {
    setSourceHtml(e.target.value);
    onChange?.(e.target.value);
  };

  return (
    <div
      className="border border-ink-200 dark:border-ink-700 rounded-md overflow-hidden bg-surface dark:bg-surface-dark cursor-text"
      onClick={() => editor?.chain().focus().run()}
    >
      <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-900">
        <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Bold"><Bold className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Italic"><Italic className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Underline"><UnderlineIcon className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Strike"><Strikethrough className="w-4 h-4" /></ToolbarButton>
        <span className="w-px h-6 bg-ink-200 dark:bg-ink-700 mx-1" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive("heading", { level: 1 })} title="H1"><Heading1 className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="H2"><Heading2 className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })} title="H3"><Heading3 className="w-4 h-4" /></ToolbarButton>
        <span className="w-px h-6 bg-ink-200 dark:bg-ink-700 mx-1" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Bullet list"><List className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Ordered list"><ListOrdered className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Quote"><Quote className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")} title="Code"><Code className="w-4 h-4" /></ToolbarButton>
        <span className="w-px h-6 bg-ink-200 dark:bg-ink-700 mx-1" />
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="Align left"><AlignLeft className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="Align center"><AlignCenter className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="Align right"><AlignRight className="w-4 h-4" /></ToolbarButton>
        <span className="w-px h-6 bg-ink-200 dark:bg-ink-700 mx-1" />
        <ToolbarButton onClick={addImage} title="Image URL"><ImageIcon className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => fileInputRef.current?.click()} title="Upload image"><Upload className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => setShowLibrary(true)} title="Pick from library"><ImageIcon className="w-4 h-4" /></ToolbarButton>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        <ToolbarButton onClick={addLink} title="Link"><LinkIcon className="w-4 h-4" /></ToolbarButton>
        <span className="w-px h-6 bg-ink-200 dark:bg-ink-700 mx-1" />
        <ToolbarButton onClick={() => editor.chain().focus().undo().run()} title="Undo"><Undo className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()} title="Redo"><Redo className="w-4 h-4" /></ToolbarButton>
        <span className="w-px h-6 bg-ink-200 dark:bg-ink-700 mx-1" />
        <ToolbarButton onClick={toggleSource} active={showSource} title="View HTML source"><CodeIcon className="w-4 h-4" /></ToolbarButton>
      </div>
      {showSource ? (
        <textarea
          value={sourceHtml}
          onChange={handleSourceChange}
          className="w-full p-6 min-h-[300px] font-mono text-sm bg-ink-50 dark:bg-ink-900 text-ink-900 dark:text-ink-100 focus:outline-none resize-y"
          spellCheck={false}
        />
      ) : (
        <EditorContent editor={editor} className="article-prose p-6 min-h-[300px] focus:outline-none [&_.ProseMirror]:min-h-[280px] [&_.ProseMirror]:cursor-text" />
      )}

      <ImageLibraryPicker
        open={showLibrary}
        onClose={() => setShowLibrary(false)}
        onImageUpload={(image) => {
          editor.commands.insertContent({
            type: 'image',
            attrs: {
              src: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
              alt: image.name,
              'data-image-id': image.id,
              'data-image-name': image.name,
            },
          });
        }}
        onSelect={(image) => {
          editor.commands.insertContent({
            type: 'image',
            attrs: {
              src: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
              alt: image.name,
              'data-image-id': image.id,
              'data-image-name': image.name,
            },
          });
        }}
      />
    </div>
  );
}