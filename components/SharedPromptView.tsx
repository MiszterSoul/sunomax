

import React from 'react';
import type { SunoPrompt } from '../types';
import { LogoIcon } from './icons';
import { FloatingCopyBar } from './FloatingCopyBar';

const PromptSection: React.FC<{ title: string; content: string; delay: number }> = ({ title, content, delay }) => {
  return (
    <div className="opacity-0 animate-fade-in-up" style={{ animationDelay: `${delay}ms` }}>
      <h3 className="font-display font-bold text-2xl text-brand mb-2">{title}</h3>
      <pre className="p-4 bg-bg-surface border border-bg-muted rounded-lg shadow-inner whitespace-pre-wrap break-words font-mono text-sm leading-relaxed overflow-x-auto text-fg-DEFAULT">
        {content}
      </pre>
    </div>
  );
};

interface SharedPromptViewProps {
  prompt: SunoPrompt;
  onGoToCreator: () => void;
}

export const SharedPromptView: React.FC<SharedPromptViewProps> = ({ prompt, onGoToCreator }) => {
  return (
    <div className="min-h-screen font-sans pb-28">
      <main className="container mx-auto max-w-3xl px-4 py-8 md:py-16">
        <header className="text-center mb-10 md:mb-12">
            <div className="animate-fade-in-up">
                <div className="inline-flex items-center justify-center gap-3">
                    <LogoIcon className="h-9 w-9 text-brand" />
                    <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-fg-DEFAULT">
                        SunoForge
                    </h1>
                </div>
            </div>
          <p className="text-lg text-fg-muted max-w-2xl mx-auto mt-4 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            A prompt has been shared with you.
          </p>
        </header>

        <section className="bg-bg-surface border border-bg-muted rounded-lg p-6 md:p-8 space-y-8">
          <PromptSection title="Lyrics" content={prompt.lyrics} delay={200} />
          <PromptSection title="Style" content={prompt.style} delay={300} />
          {prompt.negativeStyle && <PromptSection title="Negative Style" content={prompt.negativeStyle} delay={400} />}
          <PromptSection title="Title" content={prompt.title} delay={500} />
        </section>

        <div className="mt-12 text-center animate-fade-in-up" style={{ animationDelay: '600ms' }}>
          <button
            onClick={onGoToCreator}
            className="inline-flex items-center justify-center gap-3 px-6 py-3 bg-brand text-black font-bold rounded-lg shadow-lg hover:shadow-xl hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-DEFAULT focus:ring-brand transition-all duration-200"
          >
            Create Your Own Prompt
          </button>
        </div>
      </main>
      <FloatingCopyBar prompt={prompt} />
    </div>
  );
};