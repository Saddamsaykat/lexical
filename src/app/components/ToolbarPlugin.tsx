'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  UNDO_COMMAND,
  REDO_COMMAND,
  COMMAND_PRIORITY_CRITICAL,
  SELECTION_CHANGE_COMMAND,
  $createParagraphNode,
  $isTextNode,
} from 'lexical';
import { $setBlocksType } from '@lexical/selection';
import { $createHeadingNode, $isHeadingNode, HeadingTagType } from '@lexical/rich-text';
import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  $isListNode,
} from '@lexical/list';
import { $getNearestNodeOfType } from '@lexical/utils';

const FONT_SIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72];
const DEFAULT_FONT_SIZE = 16;

export default function ToolbarPlugin() {
  const [editor] = useLexicalComposerContext();
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [blockType, setBlockType] = useState<string>('paragraph');
  const [fontSize, setFontSize] = useState<number>(DEFAULT_FONT_SIZE);

  const updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) {
      setIsBold(selection.hasFormat('bold'));
      setIsItalic(selection.hasFormat('italic'));
      setIsUnderline(selection.hasFormat('underline'));
      setIsStrikethrough(selection.hasFormat('strikethrough'));

      const anchorNode = selection.anchor.getNode();
      const element =
        anchorNode.getKey() === 'root'
          ? anchorNode
          : anchorNode.getTopLevelElementOrThrow();

      if ($isHeadingNode(element)) {
        setBlockType(element.getTag());
      } else if ($isListNode(element)) {
        const parentList = $getNearestNodeOfType(anchorNode, element.constructor as never);
        setBlockType(parentList ? (parentList as unknown as { getListType(): string }).getListType() : 'paragraph');
      } else {
        setBlockType('paragraph');
      }

      // Get font size
      const node = selection.anchor.getNode();
      if ($isTextNode(node)) {
        const style = node.getStyle();
        const match = style.match(/font-size:\s*(\d+)px/);
        if (match) {
          setFontSize(parseInt(match[1], 10));
        } else {
          setFontSize(DEFAULT_FONT_SIZE);
        }
      }
    }
  }, []);

  useEffect(() => {
    return editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        updateToolbar();
        return false;
      },
      COMMAND_PRIORITY_CRITICAL,
    );
  }, [editor, updateToolbar]);

  const formatHeading = (heading: HeadingTagType) => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        if (blockType === heading) {
          $setBlocksType(selection, () => $createParagraphNode());
          setBlockType('paragraph');
        } else {
          $setBlocksType(selection, () => $createHeadingNode(heading));
          setBlockType(heading);
        }
      }
    });
  };

  const formatParagraph = () => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $setBlocksType(selection, () => $createParagraphNode());
        setBlockType('paragraph');
      }
    });
  };

  const applyFontSize = (size: number) => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        selection.getNodes().forEach((node) => {
          if ($isTextNode(node)) {
            const currentStyle = node.getStyle();
            const newStyle = currentStyle.replace(/font-size:\s*\d+px;?\s*/g, '') + `font-size: ${size}px;`;
            node.setStyle(newStyle);
          }
        });
        setFontSize(size);
      }
    });
  };

  const increaseFontSize = () => {
    const currentIndex = FONT_SIZES.indexOf(fontSize);
    const nextSize =
      currentIndex >= 0 && currentIndex < FONT_SIZES.length - 1
        ? FONT_SIZES[currentIndex + 1]
        : fontSize < FONT_SIZES[FONT_SIZES.length - 1]
          ? FONT_SIZES.find((s) => s > fontSize) || fontSize
          : fontSize;
    applyFontSize(nextSize);
  };

  const decreaseFontSize = () => {
    const currentIndex = FONT_SIZES.indexOf(fontSize);
    const prevSize =
      currentIndex > 0
        ? FONT_SIZES[currentIndex - 1]
        : fontSize > FONT_SIZES[0]
          ? [...FONT_SIZES].reverse().find((s) => s < fontSize) || fontSize
          : fontSize;
    applyFontSize(prevSize);
  };

  return (
    <div className="toolbar">
      {/* Undo / Redo */}
      <button
        onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
        className="toolbar-btn"
        title="Undo (Ctrl+Z)"
        aria-label="Undo"
      >
        ↩
      </button>
      <button
        onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
        className="toolbar-btn"
        title="Redo (Ctrl+Y)"
        aria-label="Redo"
      >
        ↪
      </button>

      <span className="toolbar-divider" />

      {/* Block Type */}
      <button
        onClick={formatParagraph}
        className={`toolbar-btn ${blockType === 'paragraph' ? 'active' : ''}`}
        title="Normal text"
      >
        ¶
      </button>
      <button
        onClick={() => formatHeading('h1')}
        className={`toolbar-btn ${blockType === 'h1' ? 'active' : ''}`}
        title="Heading 1"
      >
        H1
      </button>
      <button
        onClick={() => formatHeading('h2')}
        className={`toolbar-btn ${blockType === 'h2' ? 'active' : ''}`}
        title="Heading 2"
      >
        H2
      </button>
      <button
        onClick={() => formatHeading('h3')}
        className={`toolbar-btn ${blockType === 'h3' ? 'active' : ''}`}
        title="Heading 3"
      >
        H3
      </button>

      <span className="toolbar-divider" />

      {/* Font Size */}
      <button
        onClick={decreaseFontSize}
        className="toolbar-btn"
        title="Decrease font size"
      >
        A-
      </button>
      <select
        className="toolbar-select"
        value={fontSize}
        onChange={(e) => applyFontSize(Number(e.target.value))}
        title="Font size"
      >
        {FONT_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}px
          </option>
        ))}
      </select>
      <button
        onClick={increaseFontSize}
        className="toolbar-btn"
        title="Increase font size"
      >
        A+
      </button>

      <span className="toolbar-divider" />

      {/* Text Formatting */}
      <button
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}
        className={`toolbar-btn ${isBold ? 'active' : ''}`}
        title="Bold (Ctrl+B)"
        aria-label="Bold"
      >
        <strong>B</strong>
      </button>
      <button
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}
        className={`toolbar-btn ${isItalic ? 'active' : ''}`}
        title="Italic (Ctrl+I)"
        aria-label="Italic"
      >
        <em>I</em>
      </button>
      <button
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')}
        className={`toolbar-btn ${isUnderline ? 'active' : ''}`}
        title="Underline (Ctrl+U)"
        aria-label="Underline"
      >
        <u>U</u>
      </button>
      <button
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')}
        className={`toolbar-btn ${isStrikethrough ? 'active' : ''}`}
        title="Strikethrough"
        aria-label="Strikethrough"
      >
        <s>S</s>
      </button>

      <span className="toolbar-divider" />

      {/* Lists */}
      <button
        onClick={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)}
        className="toolbar-btn"
        title="Bullet List"
      >
        • List
      </button>
      <button
        onClick={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)}
        className="toolbar-btn"
        title="Numbered List"
      >
        1. List
      </button>
    </div>
  );
}
