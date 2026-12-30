import { Fragment } from 'react';
import { parseBody, relFor, type Inline, type LinkRel } from '@/lib/sponsored';

function InlineContent({ nodes, rel }: { nodes: Inline[]; rel: string }) {
  return (
    <>
      {nodes.map((node, i) => {
        if (node.type === 'strong') return <strong key={i}>{node.value}</strong>;
        if (node.type === 'link') {
          return (
            <a key={i} href={node.href} target="_blank" rel={rel} className="text-accent hover:underline">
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
  const rel = relFor(linkRel);
  return (
    <div className="space-y-5">
      {parseBody(body).map((block, i) => {
        if (block.type === 'heading') {
          const Tag = block.level === 2 ? 'h2' : 'h3';
          return (
            <Tag key={i} className={block.level === 2 ? 'heading-md pt-4' : 'heading-md !text-base pt-2'}>
              <InlineContent nodes={block.content} rel={rel} />
            </Tag>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={i} className="text-body list-disc pl-5 space-y-2">
              {block.items.map((item, j) => (
                <li key={j}>
                  <InlineContent nodes={item} rel={rel} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-body">
            <InlineContent nodes={block.content} rel={rel} />
          </p>
        );
      })}
    </div>
  );
}
