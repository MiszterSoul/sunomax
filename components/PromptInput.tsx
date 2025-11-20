
import React, { useState, useRef, useId } from 'react';
import { SparklesIcon, KeyboardIcon, ChevronDownIcon, ChevronUpIcon } from './icons';
import type { StandardUserInput, UserPromptInput } from '../types';
import { FormField } from './FormField';

interface PromptInputProps {
  onGenerate: (userInput: UserPromptInput) => Promise<boolean>;
  isLoading: boolean;
  isFollowUp?: boolean;
  initialData?: StandardUserInput;
}

export const PromptInput: React.FC<PromptInputProps> = ({
  onGenerate,
  isLoading,
  isFollowUp = false,
  initialData,
}) => {
  const [input, setInput] = useState<StandardUserInput>(initialData || { mode: 'standard', theme: '', title: '', style: '', lyrics: '' });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const idPrefix = useId();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setInput(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.theme.trim() && !isLoading) {
      const success = await onGenerate(input);
      if (success) {
        if (!isFollowUp) {
          setInput({ mode: 'standard', theme: '', title: '', style: '', lyrics: '' });
        } else {
          // For follow-ups, just clear the theme
          setInput(prev => ({...prev, theme: ''}))
        }
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      formRef.current?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
        <FormField
            id={`${idPrefix}-theme`}
            label={isFollowUp ? "New Theme / Idea" : "Theme / Idea"}
            name="theme"
            value={input.theme}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={isFollowUp ? "A new song about finding an old friend..." : "A chill lofi beat about a cat watching rain..."}
            as="textarea"
            rows={3}
            disabled={isLoading}
            required
        />

        <div className="pt-2">
            <button type="button" onClick={() => setShowAdvanced(!showAdvanced)} className="group flex items-center justify-between w-full text-left text-fg-muted hover:text-fg-DEFAULT transition-all rounded-lg p-2 -mx-2 hover:bg-white/5">
                <span className="font-semibold text-sm">Advanced Options</span>
                {showAdvanced 
                    ? <ChevronUpIcon className="h-4 w-4 group-hover:text-brand" /> 
                    : <ChevronDownIcon className="h-4 w-4 group-hover:text-brand" />}
            </button>

            {showAdvanced && (
                <div className="space-y-6 mt-6 pl-2 animate-fade-in-up">
                    <FormField id={`${idPrefix}-title`} label="Title (Optional)" name="title" value={input.title} onChange={handleInputChange} onKeyDown={handleKeyDown} placeholder="e.g., Rainy Day Purrs" disabled={isLoading} />
                    <FormField id={`${idPrefix}-style`} label="Style Details (Optional)" name="style" value={input.style} onChange={handleInputChange} onKeyDown={handleKeyDown} placeholder="e.g., soft piano, vinyl crackle, 80bpm" as="textarea" disabled={isLoading} maxLength={1000} />
                    <FormField id={`${idPrefix}-lyrics`} label="Lyrics (Optional)" name="lyrics" value={input.lyrics} onChange={handleInputChange} onKeyDown={handleKeyDown} placeholder="e.g., [Verse]\nPitter-patter on the glass..." as="textarea" rows={6} disabled={isLoading} maxLength={5000} />
                </div>
            )}
        </div>
      
      <button
        type="submit"
        disabled={isLoading || !input.theme.trim()}
        className="relative group w-full flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-brand-dark to-brand text-white font-bold rounded-xl shadow-lg shadow-brand/20 hover:shadow-brand/40 hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-DEFAULT focus:ring-brand transition-all duration-300 disabled:bg-none disabled:bg-bg-muted disabled:text-fg-subtle disabled:shadow-none disabled:cursor-not-allowed disabled:scale-100"
      >
        <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating...
          </>
        ) : (
          <>
            <SparklesIcon className="h-5 w-5" />
            <span className="text-lg tracking-tight">{isFollowUp ? "Generate Follow-Up" : "Generate Prompt"}</span>
            <div className="hidden md:flex items-center gap-2 ml-auto text-white/40 border-l border-white/20 pl-4">
                <span className="text-[10px] font-bold tracking-widest">CTRL+ENTER</span>
                <KeyboardIcon className="h-4 w-4" />
            </div>
          </>
        )}
      </button>
    </form>
  );
};
