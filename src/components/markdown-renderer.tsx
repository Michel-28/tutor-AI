import React from 'react';

type MarkdownRendererProps = {
  content: string;
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const renderLine = (line: string, index: number) => {
    // Headings
    if (line.startsWith('### ')) {
      return <h3 key={index} className="text-lg font-semibold mt-4 mb-2">{line.substring(4)}</h3>;
    }
    if (line.startsWith('## ')) {
      return <h2 key={index} className="text-xl font-semibold mt-6 mb-3 border-b pb-2">{line.substring(3)}</h2>;
    }
    if (line.startsWith('# ')) {
      return <h1 key={index} className="text-2xl font-bold mt-8 mb-4 border-b pb-2">{line.substring(2)}</h1>;
    }

    // Unordered list
    if (line.startsWith('* ') || line.startsWith('- ')) {
      return <li key={index} className="ml-4 list-disc">{renderInline(line.substring(2))}</li>;
    }

    // Ordered list
    if (/^\d+\.\s/.test(line)) {
        return <li key={index} className="ml-4 list-decimal">{renderInline(line.replace(/^\d+\.\s/, ''))}</li>;
    }
    
    // Paragraphs
    if (line.trim() !== '') {
        return <p key={index} className="my-2 leading-relaxed">{renderInline(line)}</p>;
    }

    return <br key={index} />;
  };
  
  const renderInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={i} className="bg-muted text-muted-foreground font-code rounded px-1 py-0.5">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  }

  const lines = content.split('\n');
  const blocks = [];
  let currentBlock: { type: 'p' | 'ul' | 'ol' | 'code'; lines: string[] } | null = null;

  for (const line of lines) {
    const isUlli = line.startsWith('* ') || line.startsWith('- ');
    const isOlli = /^\d+\.\s/.test(line);

    if (isUlli) {
      if (currentBlock?.type !== 'ul') {
        if(currentBlock) blocks.push(currentBlock);
        currentBlock = { type: 'ul', lines: [] };
      }
      currentBlock.lines.push(line);
    } else if (isOlli) {
      if (currentBlock?.type !== 'ol') {
        if(currentBlock) blocks.push(currentBlock);
        currentBlock = { type: 'ol', lines: [] };
      }
      currentBlock.lines.push(line);
    } else {
        if(currentBlock) blocks.push(currentBlock);
        currentBlock = null;
        blocks.push({ type: 'p', lines: [line] });
    }
  }
  if (currentBlock) blocks.push(currentBlock);

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
      {blocks.map((block, i) => {
        if (block.type === 'ul') {
          return <ul key={i} className="space-y-1">{block.lines.map(renderLine)}</ul>;
        }
        if (block.type === 'ol') {
          return <ol key={i} className="space-y-1">{block.lines.map(renderLine)}</ol>;
        }
        return block.lines.map(renderLine);
      })}
    </div>
  );
};
