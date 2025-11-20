

import React, { useState, useCallback } from 'react';
import type { SunoPrompt } from '../types';
import { CopyIcon, CheckIcon, ClipboardIcon } from './icons';

export const FloatingCopyBar: React.FC<{ prompt: SunoPrompt }> = ({ prompt }) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopy = useCallback((section: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  }, []);

  const handleCopyAll = useCallback(() => {
    const { lyrics, style, negativeStyle, title } = prompt;
    const fullPrompt = `Lyrics:
\`\`\`
${lyrics}
\`\`\`

Style:
\`\`\`
${style}
\`\`\`
${negativeStyle ? `\nNegative Style:\n\`\`\`\n${negativeStyle}\n\`\`\`\n` : ''}
Title:
\`\`\`
${title}
\`\`\`
`;
    handleCopy('all', fullPrompt.trim());
  }, [prompt, handleCopy]);

  const buttonClass = "flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-bg-muted/50 text-sm text-fg-muted font-semibold rounded-lg hover:bg-brand/20 hover:text-brand focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-surface focus:ring-brand transition-all duration-200";
  
  const sections = [
    { key: 'lyrics', label: 'Lyrics', text: prompt.lyrics, icon: <CopyIcon className="h-4 w-4" /> },
    { key: 'style', label: 'Style', text: prompt.style, icon: <CopyIcon className="h-4 w-4" /> },
    ...(prompt.negativeStyle ? [{ key: 'negative', label: 'Negative', text: prompt.negativeStyle, icon: <CopyIcon className="h-4 w-4" /> }] : []),
    { key: 'title', label: 'Title', text: prompt.title, icon: <CopyIcon className="h-4 w-4" /> },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-10 animate-fade-in-up" style={{animationDelay: '500ms'}}>
      <div className="container mx-auto max-w-5xl p-2 sm:p-4">
        <div className="bg-bg-surface border border-bg-muted rounded-xl shadow-2xl p-2 flex items-stretch justify-center gap-2 flex-wrap">
          {sections.map(({key, label, text, icon}) => (
            <button key={key} onClick={() => handleCopy(key, text!)} className={buttonClass}>
              {copiedSection === key ? <CheckIcon className="h-4 w-4 text-green-400" /> : icon}
              <span>{label}</span>
            </button>
          ))}
           <div className="w-px h-6 bg-bg-muted hidden sm:block mx-1 self-center"></div>
           <button key="all" onClick={handleCopyAll} className={`${buttonClass} bg-brand/20 text-brand hover:bg-brand hover:text-black`}>
              {copiedSection === 'all' ? <CheckIcon className="h-4 w-4" /> : <ClipboardIcon className="h-4 w-4" />}
              <span>Copy All</span>
            </button>
        </div>
      </div>
    </div>
  );
};