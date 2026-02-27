'use client';

import './editor.css';
import { useState } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { AutoFocusPlugin } from '@lexical/react/LexicalAutoFocusPlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import type { SerializedEditorState } from 'lexical';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import LexicalRenderer from './LexicalRenderer';
import { ListItemNode, ListNode } from '@lexical/list';
import { AutoLinkNode, LinkNode } from '@lexical/link';
import ToolbarPlugin from './ToolbarPlugin';

const theme = {
  ltr: 'ltr',
  rtl: 'rtl',
  paragraph: 'editor-paragraph',
  heading: {
    h1: 'editor-heading-h1',
    h2: 'editor-heading-h2',
    h3: 'editor-heading-h3',
    h4: 'editor-heading-h4',
    h5: 'editor-heading-h5',
  },
  list: {
    nested: {
      listitem: 'editor-nested-listitem',
    },
    ol: 'editor-list-ol',
    ul: 'editor-list-ul',
    listitem: 'editor-listitem',
  },
  text: {
    bold: 'editor-text-bold',
    italic: 'editor-text-italic',
    underline: 'editor-text-underline',
    strikethrough: 'editor-text-strikethrough',
    code: 'editor-text-code',
  },
  quote: 'editor-quote',
  code: 'editor-code',
};

function onError(error: Error): void {
  console.error(error);
}

// Inner component — has access to LexicalComposerContext
function EditorInner() {
  const [editor] = useLexicalComposerContext();
  const [preview, setPreview] = useState<SerializedEditorState | null>(null);

  const handleSubmit = () => {
    const json = editor.getEditorState().toJSON();
    setPreview(json);
  };

  return (
    <>
      <div className="editor-inner">
        <RichTextPlugin
          contentEditable={
            <ContentEditable
              className="editor-input"
              aria-placeholder="Start typing here..."
              placeholder={
                <div className="editor-placeholder">
                  Start typing here...
                </div>
              }
            />
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <AutoFocusPlugin />
        <ListPlugin />
      </div>

      {/* Submit Button */}
      <div className="editor-submit-area">
        <button className="editor-submit-btn" onClick={handleSubmit}>
          Submit
        </button>
      </div>

      {/* Preview Output */}
      {preview !== null && (
        <div className="editor-preview">
          <div className="editor-preview-label">Output</div>
          <div className="editor-preview-content">
            <LexicalRenderer state={preview} />
          </div>
        </div>
      )}
    </>
  );
}

export default function Editor() {
  const initialConfig = {
    namespace: 'MyEditor',
    theme,
    onError,
    nodes: [
      HeadingNode,
      ListNode,
      ListItemNode,
      QuoteNode,
      AutoLinkNode,
      LinkNode,
    ],
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="editor-container">
        <ToolbarPlugin />
        <EditorInner />
      </div>
    </LexicalComposer>
  );
}
