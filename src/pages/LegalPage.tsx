import { ArrowLeft } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { parseMarkdownDocument, type InlineSegment } from '../shared/markdown';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  navigate: (to: string) => void;
}

function renderInlineSegments(segments: InlineSegment[]) {
  return segments.map((seg, idx) => {
    if (seg.type === 'bold') {
      return (
        <strong key={idx} className="font-semibold text-[#0F172A]">
          {seg.text}
        </strong>
      );
    }
    if (seg.type === 'italic') {
      return <em key={idx}>{seg.text}</em>;
    }
    if (seg.type === 'code') {
      return (
        <code key={idx} className="px-1.5 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1] text-xs font-mono">
          {seg.text}
        </code>
      );
    }
    if (seg.type === 'link') {
      return (
        <a
          key={idx}
          href={seg.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#0EA5E9] underline hover:text-[#0369A1]"
        >
          {seg.text}
        </a>
      );
    }
    return <span key={idx}>{seg.text}</span>;
  });
}

export function LegalPage({ type, navigate }: LegalPageProps) {
  const { effectiveSettings } = useTrojax();
  const rawMarkdown =
    type === 'privacy'
      ? effectiveSettings.privacyPolicyMarkdown
      : effectiveSettings.termsMarkdown;
  const parsed = parseMarkdownDocument(rawMarkdown || '');

  return (
    <div className="bg-[#F8FAFC] py-14 lg:py-20 min-h-[60vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0369A1] hover:text-[#0EA5E9]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </button>

        <article className="rounded-2xl border border-[#DCEAF5] bg-white p-8 sm:p-10 space-y-5 shadow-xs">
          {parsed.blocks.map((block, idx) => {
            if (block.type === 'heading') {
              if (block.level === 1) {
                return (
                  <h1 key={idx} className="font-display text-3xl font-extrabold text-[#0F172A]">
                    {block.text}
                  </h1>
                );
              }
              return (
                <h2 key={idx} className="font-display text-xl font-bold text-[#0F172A] pt-3">
                  {block.text}
                </h2>
              );
            }
            if (block.type === 'list') {
              const ListTag = block.ordered ? 'ol' : 'ul';
              return (
                <ListTag
                  key={idx}
                  className={`space-y-2 pl-5 text-sm sm:text-base text-[#475569] ${
                    block.ordered ? 'list-decimal' : 'list-disc'
                  }`}
                >
                  {block.items.map((item, iIdx) => (
                    <li key={iIdx}>{renderInlineSegments(item)}</li>
                  ))}
                </ListTag>
              );
            }
            if (block.type === 'paragraph') {
              return (
                <p key={idx} className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {renderInlineSegments(block.segments)}
                </p>
              );
            }
            if (block.type === 'hr') {
              return <hr key={idx} className="border-[#DCEAF5]" />;
            }
            return null;
          })}
        </article>
      </div>
    </div>
  );
}
