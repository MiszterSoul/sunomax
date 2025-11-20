
import React, { useState, useMemo, useEffect } from 'react';
import type { SunoPrompt, StandardUserInput } from '../types';
import { PromptInput } from './PromptInput';
import { ChevronDownIcon, ChevronUpIcon, SparklesIcon, CopyIcon, CheckIcon, PhotoIcon, TerminalIcon, DownloadIcon } from './icons';
import { generateVideoPrompt, generateCoverImage } from '../services/geminiService';
import { GoogleGenAI } from '@google/genai';

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
    const [copied, setCopied] = useState(false);
    
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button 
            onClick={handleCopy} 
            className="text-fg-muted hover:text-brand transition-colors p-1.5 rounded-md hover:bg-white/5 flex items-center gap-2 text-xs font-mono uppercase tracking-wider"
            title="Copy section"
        >
            {copied ? <><CheckIcon className="w-3 h-3 text-green-400" /> <span className="text-green-400">Copied</span></> : <><CopyIcon className="w-3 h-3" /> <span>Copy</span></>}
        </button>
    );
};

const PromptSection: React.FC<{ title: string; content: string; delay: number; showActions?: boolean; isCode?: boolean }> = ({ title, content, delay, showActions = true, isCode = true }) => {
  return (
    <div className="opacity-0 animate-fade-in-up group" style={{ animationDelay: `${delay}ms` }}>
      <div className="bg-black/40 border border-bg-muted rounded-lg overflow-hidden hover:border-brand/30 transition-all duration-300 backdrop-blur-md shadow-2xl">
        {/* Terminal Header */}
        <div className="bg-bg-surface/80 border-b border-bg-muted px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500/50"></div>
                </div>
                <h3 className="font-mono text-xs font-bold text-fg-subtle/80 uppercase tracking-widest ml-2">{title}.txt</h3>
            </div>
            {showActions && <CopyButton text={content} />}
        </div>
        
        {/* Content Area */}
        <div className="relative p-1">
            <div className={`
                p-5 max-h-[500px] overflow-y-auto custom-scrollbar
                ${isCode ? 'font-mono text-sm leading-relaxed text-fg-DEFAULT bg-black/20' : 'font-sans text-base leading-relaxed text-fg-DEFAULT'}
            `}>
                <pre className="whitespace-pre-wrap break-words font-inherit">
                    {content}
                </pre>
            </div>
            {/* Scanline decoration */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,23,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] z-20 bg-[length:100%_2px,3px_100%] opacity-20"></div>
        </div>
      </div>
    </div>
  );
};

interface PromptDisplayProps {
  prompt: SunoPrompt;
  onGenerateFollowUp: (userInput: StandardUserInput) => Promise<boolean>;
  isLoading: boolean;
  ai: GoogleGenAI | null;
}

export const PromptDisplay: React.FC<PromptDisplayProps> = ({ prompt, onGenerateFollowUp, isLoading, ai }) => {
  const [showFollowUp, setShowFollowUp] = useState(false);
  
  // Video Prompt State
  const [videoPrompt, setVideoPrompt] = useState<string | null>(null);
  const [isGeneratingVideoPrompt, setIsGeneratingVideoPrompt] = useState<boolean>(false);
  const [videoPromptError, setVideoPromptError] = useState<string | null>(null);
  
  // Cover Image State
  const [coverImages, setCoverImages] = useState<string[] | null>(null);
  const [isGeneratingCover, setIsGeneratingCover] = useState<boolean>(false);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [imageCount, setImageCount] = useState<number>(4);

  const [showTags, setShowTags] = useState(true);
  
  const stripTags = (text: string) => text.replace(/^\[.*?\]\s*\n?/gm, '').trim();
  const cleanLyrics = useMemo(() => stripTags(prompt.lyrics), [prompt.lyrics]);

  // Scroll to top on mount
  useEffect(() => {
      const element = document.getElementById('results-anchor');
      if(element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
  }, []);
  
  const handleGenerateVideoPrompt = async () => {
    if (!ai || isGeneratingVideoPrompt) return;
    setIsGeneratingVideoPrompt(true);
    setVideoPrompt(null);
    setVideoPromptError(null);
    try {
        const result = await generateVideoPrompt(ai, prompt);
        setVideoPrompt(result);
    } catch (err) {
        setVideoPromptError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
        setIsGeneratingVideoPrompt(false);
    }
  };

  const handleGenerateCoverImage = async () => {
    if (!ai || isGeneratingCover) return;
    setIsGeneratingCover(true);
    setCoverImages(null);
    setCoverError(null);
    try {
        const results = await generateCoverImage(ai, prompt, imageCount);
        setCoverImages(results);
    } catch (err) {
        setCoverError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
        setIsGeneratingCover(false);
    }
  };

  return (
    <div id="results-anchor" className="space-y-10 py-6 animate-enter-boom origin-center">
      
      {/* Success Banner */}
      <div className="flex items-center justify-center gap-4 mb-12 animate-fade-in-up">
        <div className="h-px w-16 bg-gradient-to-r from-transparent to-green-500/50"></div>
        <div className="flex items-center gap-2 px-4 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full backdrop-blur-md shadow-[0_0_15px_-3px_rgba(34,197,94,0.3)]">
            <CheckIcon className="w-3.5 h-3.5 text-green-400" />
            <span className="text-xs font-bold text-green-400 tracking-wide uppercase font-display">Generation Complete</span>
        </div>
        <div className="h-px w-16 bg-gradient-to-l from-transparent to-green-500/50"></div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {prompt.basedOn && <PromptSection title="REFERENCE_SOURCE" content={prompt.basedOn} delay={100} />}
        
        <div className="opacity-0 animate-fade-in-up" style={{ animationDelay: `${prompt.basedOn ? 200 : 100}ms` }}>
             <div className="bg-black/40 border border-bg-muted rounded-lg overflow-hidden hover:border-brand/30 transition-all duration-300 backdrop-blur-md shadow-2xl">
                <div className="bg-bg-surface/80 border-b border-bg-muted px-4 py-2.5 flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="flex gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500/50"></div>
                        </div>
                        <h3 className="font-mono text-xs font-bold text-fg-subtle/80 uppercase tracking-widest ml-2">LYRICS_MODULE.txt</h3>
                    </div>
                    <div className="flex items-center gap-2">
                        <button 
                            type="button" 
                            onClick={() => setShowTags(!showTags)}
                            className="text-[10px] font-bold tracking-wider text-fg-muted hover:text-fg-DEFAULT border border-bg-muted/50 bg-white/5 hover:bg-white/10 rounded px-2 py-1 transition-all"
                        >
                            {showTags ? 'HIDE TAGS' : 'SHOW TAGS'}
                        </button>
                        <div className="w-px h-4 bg-bg-muted"></div>
                        <CopyButton text={showTags ? prompt.lyrics : cleanLyrics} />
                    </div>
                </div>
                <div className="relative bg-black/20">
                    <pre className="p-6 whitespace-pre-wrap break-words font-mono text-sm leading-7 text-fg-DEFAULT overflow-x-auto">
                        {showTags ? prompt.lyrics : cleanLyrics}
                    </pre>
                     <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,23,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] z-20 bg-[length:100%_2px,3px_100%] opacity-20"></div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="space-y-8">
                <PromptSection title="STYLE_PARAMS" content={prompt.style} delay={prompt.basedOn ? 300 : 200} />
                {prompt.negativeStyle && <PromptSection title="EXCLUSION_LIST" content={prompt.negativeStyle} delay={prompt.basedOn ? 400 : 300} />}
             </div>
             <div>
                 <PromptSection title="TITLE_METADATA" content={prompt.title} delay={prompt.basedOn ? 500 : 400} />
                 
                 {/* Visual Spacer */}
                 <div className="h-8"></div>
                 
                 <div className="p-6 rounded-xl border border-dashed border-bg-muted/50 bg-bg-surface/30 backdrop-blur-sm flex flex-col items-center justify-center text-center animate-fade-in-up opacity-60" style={{ animationDelay: '600ms' }}>
                    <TerminalIcon className="w-8 h-8 text-fg-subtle mb-2" />
                    <p className="text-xs font-mono text-fg-muted">END OF GENERATION STREAM</p>
                 </div>
             </div>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Video Prompt Section */}
        <div className="p-8 rounded-2xl bg-bg-surface/40 border border-bg-muted backdrop-blur-sm flex flex-col hover:border-brand/30 transition-all duration-300 group hover:shadow-[0_0_30px_-10px_rgba(var(--color-brand),0.15)]">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-bg-muted rounded-lg">
                    <SparklesIcon className="w-5 h-5 text-fg-DEFAULT" />
                </div>
                <h2 className="font-display text-lg font-bold text-fg-DEFAULT">Video Prompt</h2>
            </div>
            <p className="text-sm text-fg-muted mb-6 leading-relaxed">Generate a high-fidelity cinematic prompt optimized for Google Veo video generation.</p>
            
            <div className="mt-auto">
                <button
                    type="button"
                    onClick={handleGenerateVideoPrompt}
                    disabled={isGeneratingVideoPrompt || !ai}
                    className="group w-full flex items-center justify-center gap-3 px-6 py-3 bg-bg-muted/50 text-fg-DEFAULT font-medium rounded-xl border border-bg-muted hover:bg-brand hover:text-white hover:border-brand focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-DEFAULT focus:ring-brand transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isGeneratingVideoPrompt ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                    </>
                    ) : (
                    <>
                        <span>Generate Prompt</span>
                    </>
                    )}
                </button>
            </div>
            
            {videoPromptError && (
            <div className="mt-4 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-left text-sm" role="alert">
                <strong className="font-bold block mb-1">Error</strong>
                {videoPromptError}
            </div>
            )}
            
            {videoPrompt && (
                <div className="text-left mt-6">
                    <PromptSection title="VEO_PROMPT" content={videoPrompt} delay={0} isCode={false} />
                </div>
            )}
        </div>

        {/* Cover Art Section */}
        <div className="p-8 rounded-2xl bg-bg-surface/40 border border-bg-muted backdrop-blur-sm flex flex-col hover:border-brand/30 transition-all duration-300 group hover:shadow-[0_0_30px_-10px_rgba(var(--color-brand),0.15)]">
             <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-bg-muted rounded-lg">
                    <PhotoIcon className="w-5 h-5 text-fg-DEFAULT" />
                </div>
                <h2 className="font-display text-lg font-bold text-fg-DEFAULT">Cover Art</h2>
            </div>
            <p className="text-sm text-fg-muted mb-6 leading-relaxed">Synthesize high-resolution album cover art based on the lyrics using Imagen 3.0.</p>

             {/* Variations Selector */}
             <div className="mb-6">
                <label className="text-xs font-bold uppercase tracking-widest text-fg-muted mb-2 block">Variations</label>
                <div className="flex bg-bg-muted/50 rounded-lg p-1 border border-bg-muted">
                    {[1, 2, 3, 4].map(num => (
                        <button
                            key={num}
                            onClick={() => setImageCount(num)}
                            disabled={isGeneratingCover}
                            className={`flex-1 py-1.5 text-sm font-medium rounded transition-all ${imageCount === num ? 'bg-brand text-white shadow-md' : 'text-fg-muted hover:text-fg-DEFAULT'}`}
                        >
                            {num}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-auto">
                <button
                    type="button"
                    onClick={handleGenerateCoverImage}
                    disabled={isGeneratingCover || !ai}
                    className="group w-full flex items-center justify-center gap-3 px-6 py-3 bg-bg-muted/50 text-fg-DEFAULT font-medium rounded-xl border border-bg-muted hover:bg-brand hover:text-white hover:border-brand focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-DEFAULT focus:ring-brand transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                     {isGeneratingCover ? (
                    <>
                         <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Rendering...
                    </>
                    ) : (
                    <>
                        <span>Generate {imageCount} Cover{imageCount > 1 ? 's' : ''}</span>
                    </>
                    )}
                </button>
            </div>

            {coverError && (
                <div className="mt-4 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-left text-sm" role="alert">
                    <strong className="font-bold block mb-1">Error</strong>
                    {coverError}
                </div>
            )}

            {coverImages && coverImages.length > 0 && (
                <div className={`mt-6 pt-0 animate-fade-in-up grid gap-4 ${coverImages.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                     {coverImages.map((imgSrc, idx) => (
                         <div key={idx} className="relative rounded-xl overflow-hidden border border-bg-muted shadow-lg group aspect-square bg-bg-surface/50">
                            <img src={imgSrc} alt={`Generated Cover Art ${idx + 1}`} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
                                <a href={imgSrc} download={`cover-${prompt.title.replace(/\s+/g, '-').toLowerCase()}-${idx + 1}.jpg`} className="p-2.5 bg-white/10 hover:bg-brand hover:text-black rounded-full backdrop-blur-sm transition-all transform hover:scale-110" title="Download">
                                    <DownloadIcon className="w-5 h-5" />
                                </a>
                            </div>
                         </div>
                     ))}
                </div>
            )}
            {coverImages && (
                 <p className="text-[10px] text-fg-subtle mt-4 font-mono text-center uppercase tracking-widest">Rendered via Imagen 3.0</p>
            )}
        </div>
      </div>


      <div className="mt-16 pt-8 border-t border-bg-muted/30">
         <button 
            type="button" 
            onClick={() => setShowFollowUp(!showFollowUp)} 
            className="w-full flex flex-col items-center justify-between text-left text-fg-DEFAULT hover:text-brand transition-all rounded-xl p-6 group focus:outline-none border border-transparent hover:border-bg-muted hover:bg-bg-surface/50"
        >
            <div className="text-center">
                 <h2 className="font-display text-xl font-bold">Continue the Session</h2>
                 <p className="text-fg-muted text-sm mt-1">
                    {showFollowUp ? 'Provide a new theme or lyrics below.' : 'Create a follow-up song in the same style.'}
                 </p>
            </div>
            {showFollowUp 
              ? <ChevronUpIcon className="h-5 w-5 mt-4 text-fg-subtle group-hover:text-brand transition-colors" /> 
              : <ChevronDownIcon className="h-5 w-5 mt-4 text-fg-subtle group-hover:text-brand transition-colors" />}
        </button>

        {showFollowUp && (
             <div className="mt-8 animate-fade-in-up">
                <PromptInput 
                  onGenerate={onGenerateFollowUp} 
                  isLoading={isLoading}
                  isFollowUp={true}
                />
            </div>
        )}
      </div>
    </div>
  );
};
