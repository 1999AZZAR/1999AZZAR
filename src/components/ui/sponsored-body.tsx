import { Fragment } from 'react';
import { parseBody, relFor, type Inline, type LinkRel } from '@/lib/sponsored';

function InlineContent({ nodes, linkRel }: { nodes: Inline[]; linkRel: LinkRel }) {
  return (
    <>
      {nodes.map((node, i) => {
        if (node.type === 'strong') {
          return (
            <strong key={i}>
              <InlineContent nodes={node.value} linkRel={linkRel} />
            </strong>
          );
        }
        if (node.type === 'code') {
          return (
            <code key={i} className="font-mono text-[0.9em] bg-text/[0.06] border border-border px-1.5 py-0.5 break-words">
              {node.value}
            </code>
          );
        }
        if (node.type === 'link') {
          return (
            <a key={i} href={node.href} target="_blank" rel={relFor(linkRel, node.href)} className="text-accent underline underline-offset-2 hover:no-underline">
              {node.text}
            </a>
          );
        }
        return <Fragment key={i}>{node.value}</Fragment>;
      })}
    </>
  );
}

export default function SponsoredBody({ body, linkRel }: { body: string; linkRel: LinkRel }) {
  return (
    <div className="space-y-5">
      {parseBody(body).map((block, i) => {
        if (block.type === 'heading') {
          const Tag = block.level === 2 ? 'h2' : 'h3';
          return (
            <Tag key={i} className={block.level === 2 ? 'heading-md pt-4' : 'heading-md !text-base pt-2'}>
              <InlineContent nodes={block.content} linkRel={linkRel} />
            </Tag>
          );
        }
        if (block.type === 'code') {
          return (
            <figure key={i} className="border border-border bg-text/[0.04]">
              {block.lang && (
                <figcaption className="mono-meta text-[0.55rem] px-4 py-2 border-b border-border">{block.lang}</figcaption>
              )}
              <pre className="overflow-x-auto p-4 text-[0.8rem] leading-relaxed" tabIndex={0}>
                <code className="font-mono">{block.code}</code>
              </pre>
            </figure>
          );
        }
        if (block.type === 'list') {
          const items = block.items.map((item, j) => (
            <li key={j}>
              <InlineContent nodes={item} linkRel={linkRel} />
            </li>
          ));
          return block.ordered ? (
            <ol key={i} start={block.start} className="text-body list-decimal pl-6 space-y-2">
              {items}
            </ol>
          ) : (
            <ul key={i} className="text-body list-disc pl-5 space-y-2">
              {items}
            </ul>
          );
        }
        return (
          <p key={i} className="text-body">
            <InlineContent nodes={block.content} linkRel={linkRel} />
          </p>
        );
      })}
    </div>
  );
}
