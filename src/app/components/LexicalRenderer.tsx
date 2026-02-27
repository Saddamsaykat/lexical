'use client';

import React from 'react';
import type { SerializedEditorState, SerializedLexicalNode } from 'lexical';

// Text format bitmask constants (Lexical spec)
const IS_BOLD        = 1;
const IS_ITALIC      = 2;
const IS_STRIKETHROUGH = 4;
const IS_UNDERLINE   = 8;
const IS_CODE        = 16;
const IS_SUBSCRIPT   = 32;
const IS_SUPERSCRIPT = 64;

type LexicalNode = SerializedLexicalNode & Record<string, unknown>;

function renderNode(node: LexicalNode, index: number): React.ReactNode {
  switch (node.type) {
    case 'root': {
      const children = (node.children as LexicalNode[]) ?? [];
      return (
        <React.Fragment key={index}>
          {children.map((child, i) => renderNode(child, i))}
        </React.Fragment>
      );
    }

    case 'paragraph': {
      const children = (node.children as LexicalNode[]) ?? [];
      return (
        <p key={index} style={{ margin: '0 0 8px 0', lineHeight: 1.7 }}>
          {children.length === 0
            ? <br />
            : children.map((child, i) => renderNode(child, i))}
        </p>
      );
    }

    case 'heading': {
      const ALLOWED_HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
      const rawTag = (node.tag as string) ?? 'h1';
      const tag = ALLOWED_HEADING_TAGS.has(rawTag) ? rawTag : 'h1';
      const children = (node.children as LexicalNode[]) ?? [];
      const sizes: Record<string, string> = {
        h1: '28px', h2: '24px', h3: '20px', h4: '18px', h5: '16px',
      };
      const weights: Record<string, number> = {
        h1: 700, h2: 600, h3: 600, h4: 600, h5: 600,
      };
      return React.createElement(
        tag,
        {
          key: index,
          style: {
            fontSize: sizes[tag] ?? '20px',
            fontWeight: weights[tag] ?? 600,
            margin: '16px 0 8px',
            color: '#111',
            lineHeight: 1.3,
          },
        },
        children.map((child, i) => renderNode(child, i)),
      );
    }

    case 'text': {
      const text = (node.text as string) ?? '';
      const format = (node.format as number) ?? 0;
      const style: React.CSSProperties = {};

      if (format & IS_BOLD)           style.fontWeight = 'bold';
      if (format & IS_ITALIC)         style.fontStyle = 'italic';
      if (format & IS_UNDERLINE)      style.textDecoration = 'underline';
      if (format & IS_STRIKETHROUGH)  style.textDecoration = 'line-through';
      if (format & IS_SUBSCRIPT)      style.verticalAlign = 'sub';
      if (format & IS_SUPERSCRIPT)    style.verticalAlign = 'super';

      const fontSize = node.style
        ? ((node.style as string).match(/font-size:\s*(\d+)px/) ?? [])[1]
        : null;
      if (fontSize) style.fontSize = `${fontSize}px`;

      if (format & IS_CODE) {
        return (
          <code
            key={index}
            style={{
              background: '#f0f0f0',
              padding: '2px 6px',
              borderRadius: '4px',
              fontFamily: "'Courier New', monospace",
              fontSize: '0.9em',
            }}
          >
            {text}
          </code>
        );
      }

      if (Object.keys(style).length === 0) return text;
      return <span key={index} style={style}>{text}</span>;
    }

    case 'linebreak':
      return <br key={index} />;

    case 'list': {
      const listType = (node.listType as string) ?? 'bullet';
      const children = (node.children as LexicalNode[]) ?? [];
      const Tag = listType === 'number' ? 'ol' : 'ul';
      return (
        <Tag
          key={index}
          style={{ paddingLeft: '24px', margin: '4px 0' }}
        >
          {children.map((child, i) => renderNode(child, i))}
        </Tag>
      );
    }

    case 'listitem': {
      const children = (node.children as LexicalNode[]) ?? [];
      return (
        <li key={index} style={{ margin: '4px 0' }}>
          {children.map((child, i) => renderNode(child, i))}
        </li>
      );
    }

    case 'quote': {
      const children = (node.children as LexicalNode[]) ?? [];
      return (
        <blockquote
          key={index}
          style={{
            margin: '8px 0',
            padding: '10px 16px',
            borderLeft: '4px solid #93c5fd',
            background: '#f0f7ff',
            color: '#333',
            fontStyle: 'italic',
          }}
        >
          {children.map((child, i) => renderNode(child, i))}
        </blockquote>
      );
    }

    case 'code': {
      const children = (node.children as LexicalNode[]) ?? [];
      return (
        <pre
          key={index}
          style={{
            background: '#282c34',
            color: '#abb2bf',
            fontFamily: "'Courier New', monospace",
            fontSize: '14px',
            padding: '12px 16px',
            borderRadius: '6px',
            margin: '8px 0',
            overflowX: 'auto',
          }}
        >
          {children.map((child, i) => renderNode(child, i))}
        </pre>
      );
    }

    default:
      return null;
  }
}

interface LexicalRendererProps {
  state: SerializedEditorState;
}

export default function LexicalRenderer({ state }: LexicalRendererProps) {
  const root = state.root as LexicalNode;
  return (
    <div style={{ fontSize: '16px', lineHeight: 1.7, color: '#1a1a1a' }}>
      {renderNode(root, 0)}
    </div>
  );
}
