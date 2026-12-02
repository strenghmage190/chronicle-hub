"use client";

import { Fragment, type ReactNode } from "react";
import {
  parseMarkdownBlocks,
  type MarkdownInlineNode,
} from "@/lib/markdown";
import { cn } from "@/lib/utils";

function renderInlineNodes(nodes: MarkdownInlineNode[], keyPrefix: string, renderText?: (text: string) => ReactNode) {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case "text":
        return <Fragment key={key}>{renderText ? renderText(node.content) : node.content}</Fragment>;
      case "strong":
        return (
          <strong key={key} className="font-semibold text-[var(--color-text)]">
            {renderInlineNodes(node.children, key, renderText)}
          </strong>
        );
      case "em":
        return (
          <em key={key} className="italic text-[var(--color-muted)]">
            {renderInlineNodes(node.children, key, renderText)}
          </em>
        );
      case "code":
        return (
          <code
            key={key}
            className="rounded border border-white/10 bg-white/10 px-1 py-0.5 font-mono text-[0.9em] text-[var(--color-text)]"
          >
            {node.content}
          </code>
        );
      case "link":
        return (
          <a
            key={key}
            href={node.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--color-primary)] underline underline-offset-2 hover:opacity-80"
          >
            {node.label}
          </a>
        );
    }
  });
}

interface MarkdownContentProps {
  content: string;
  renderText?: (text: string) => ReactNode;
  className?: string;
}

export function MarkdownContent({ content, className, renderText }: MarkdownContentProps) {
  const blocks = parseMarkdownBlocks(content);

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "space-y-2.5 text-xs leading-relaxed text-[var(--color-text)]/90",
        className
      )}
    >
      {blocks.map((block, index) => {
        const key = `block-${index}`;
        switch (block.type) {
          case "heading": {
            const Tag = block.level === 1 ? "h3" : block.level === 2 ? "h4" : "h5";
            return (
              <Tag
                key={key}
                className={cn(
                  "font-semibold text-[var(--color-text)]",
                  block.level === 1 && "text-sm",
                  block.level === 2 && "text-xs uppercase tracking-wide",
                  block.level === 3 && "text-xs"
                )}
              >
                {renderInlineNodes(block.children, key, renderText)}
              </Tag>
            );
          }
          case "paragraph":
            return <p key={key}>{renderInlineNodes(block.children, key, renderText)}</p>;
          case "blockquote":
            return (
              <blockquote
                key={key}
                className="border-l-2 border-[var(--color-primary)]/50 pl-3 italic text-[var(--color-muted)]"
              >
                {renderInlineNodes(block.children, key, renderText)}
              </blockquote>
            );
          case "ul":
            return (
              <ul key={key} className="list-disc space-y-1.5 pl-4">
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`}>
                    {renderInlineNodes(item, `${key}-li-${itemIdx}`, renderText)}
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={key} className="list-decimal space-y-1.5 pl-4">
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`}>
                    {renderInlineNodes(item, `${key}-li-${itemIdx}`, renderText)}
                  </li>
                ))}
              </ol>
            );
        }
      })}
    </div>
  );
}
