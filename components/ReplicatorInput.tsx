
import React, { useState, useRef } from 'react';
import { SparklesIcon, TrashIcon } from './icons';
import type { ReplicatorUserInput, UserPromptInput, ReplicatorSource } from '../types';
import { FormField } from './FormField';

interface ReplicatorInputProps {
  onGenerate: (userInput: UserPromptInput) => Promise<boolean>;
  isLoading: boolean;
  initialData?: ReplicatorUserInput;
}

let nextSourceId = 1;

export const ReplicatorInput: React.FC<ReplicatorInputProps> = ({
  onGenerate,
  isLoading,
  initialData,
}) => {
  const [sources, setSources] = useState<ReplicatorSource[]>(
    initialData?.sources || [{ id: nextSourceId++, url: '', context: '' }]
  );
  const [newTheme, setNewTheme] = useState(initialData?.newTheme || '');

  const handleSourceChange = (id: number, field: 'url' | 'context', value: string) => {
    setSources(prevSources =>
      prevSources.map(source =>
        source.id === id ? { ...source, [field]: value } : source
      )
    );
  };

  const addSource = () => {
    setSources(prev => [...prev, { id: nextSourceId++, url: '', context: '' }]);
  };

  const removeSource = (id: number) => {
    setSources(prev => prev.filter(source => source.id !== id));
  };

  const handleSubmit = async (task: ReplicatorUserInput['task']) => {
    if (isLoading || sources.some(s => !s.url.trim())) return;

    const userInput: ReplicatorUserInput = {
      mode: 'replicator',
      sources: sources.filter(s => s.url.trim()),
      task,
      newTheme: newTheme.trim() || undefined,
    };
    
    const success = await onGenerate(userInput);
    if (success) {
      setSources([{ id: nextSourceId++, url: '', context: '' }]);
      setNewTheme('');
    }
  };

  const isMultiSource = sources.length > 1;

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        {sources.map((source, index) => (
          <div key={source.id} className="p-6 bg-bg-surface/50 backdrop-blur-sm border border-bg-muted rounded-xl space-y-4 relative animate-fade-in-up">
            <h3 className="font-bold text-sm uppercase tracking-wider text-fg-muted">Source {index + 1}</h3>
            <FormField
              id={`source-url-${source.id}`}
              label="YouTube URL"
              name={`url_${source.id}`}
              value={source.url}
              onChange={(e) => handleSourceChange(source.id, 'url', e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              disabled={isLoading}
              required
            />
            <FormField
              id={`source-context-${source.id}`}
              label="Context (Artist, Title, focus)"
              name={`context_${source.id}`}
              value={source.context}
              onChange={(e) => handleSourceChange(source.id, 'context', e.target.value)}
              placeholder="e.g., Queen - Bohemian Rhapsody"
              disabled={isLoading}
            />
            {sources.length > 1 && (
              <button
                type="button"
                onClick={() => removeSource(source.id)}
                className="absolute top-4 right-4 p-2 rounded-lg text-fg-subtle hover:bg-red-500/10 hover:text-red-400 transition-colors"
                aria-label="Remove source"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        ))}
      </div>
      
      <button
        type="button"
        onClick={addSource}
        className="w-full px-4 py-3 text-sm font-semibold border-2 border-dashed border-bg-muted text-fg-muted rounded-xl hover:border-brand/50 hover:text-brand hover:bg-brand/5 transition-all"
      >
        + Add Source for Blending
      </button>

      {(isMultiSource || newTheme) && (
        <div className="border-t border-bg-muted/50 pt-6 animate-fade-in-up">
            <FormField
                id="new-theme"
                label={isMultiSource ? "New Song Theme (for blend)" : "New Theme / Idea (for new track)"}
                name="newTheme"
                value={newTheme}
                onChange={(e) => setNewTheme(e.target.value)}
                placeholder="e.g., A cyberpunk detective story..."
                as="textarea"
                rows={3}
                disabled={isLoading}
                required={isMultiSource}
            />
        </div>
      )}

      <div className={`grid gap-4 ${!isMultiSource ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
        {isMultiSource ? (
            <button
                type="button"
                onClick={() => handleSubmit('blend')}
                disabled={isLoading || sources.some(s => !s.url.trim()) || !newTheme.trim()}
                className="group w-full flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-brand-dark to-brand text-white font-bold rounded-xl shadow-lg shadow-brand/20 hover:shadow-brand/40 hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-DEFAULT focus:ring-brand transition-all duration-300 disabled:bg-none disabled:bg-bg-muted disabled:text-fg-subtle disabled:shadow-none disabled:cursor-not-allowed disabled:scale-100"
            >
                <SparklesIcon className="h-5 w-5" />
                <span className="text-lg tracking-tight">Create New Song (Blend)</span>
            </button>
        ) : (
            <>
                <button
                    type="button"
                    onClick={() => handleSubmit('replicate')}
                    disabled={isLoading || sources.some(s => !s.url.trim())}
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-bg-surface text-fg-DEFAULT font-bold rounded-xl border border-bg-muted hover:bg-bg-muted hover:border-fg-subtle transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                    <span className="text-lg">Replicate Song</span>
                </button>
                <button
                    type="button"
                    onClick={() => handleSubmit('inspire')}
                    disabled={isLoading || sources.some(s => !s.url.trim()) || !newTheme.trim()}
                    className="group w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-brand-dark to-brand text-white font-bold rounded-xl shadow-lg shadow-brand/20 hover:shadow-brand/40 hover:scale-[1.01] transition-all duration-300 disabled:bg-none disabled:bg-bg-muted disabled:text-fg-subtle disabled:shadow-none disabled:cursor-not-allowed disabled:scale-100"
                    >
                    <SparklesIcon className="h-5 w-5" />
                    <span className="text-lg tracking-tight">New Track from Style</span>
                </button>
            </>
        )}
      </div>
    </div>
  );
};
