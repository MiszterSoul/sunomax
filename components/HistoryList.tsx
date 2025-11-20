
import React, { useRef } from 'react';
import type { HistoryItem, Rating, SunoPrompt } from '../types';
import { ThumbsUpIcon, ThumbsDownIcon, TrashIcon, SparklesIcon, ShareIcon, DownloadIcon, UploadIcon, LogoIcon } from './icons';

const getHistoryItemDescription = (item: HistoryItem): string => {
    if (item.userInput.mode === 'replicator') {
        return item.prompt.basedOn || `Blend of ${item.userInput.sources.length} sources`;
    }
    return item.userInput.theme;
}

interface HistoryItemRowProps {
  item: HistoryItem;
  isActive: boolean;
  onSelect: (id: string) => void;
  onRate: (id:string, rating: Rating) => void;
  onDelete: (id: string) => void;
  onShare: (prompt: SunoPrompt) => void;
  index: number;
}

const HistoryItemRow: React.FC<HistoryItemRowProps> = ({ item, isActive, onSelect, onRate, onDelete, onShare, index }) => {
  const date = new Date(item.createdAt);
  const formattedDate = `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  
  const ratingButtonClass = (rating: 'liked' | 'disliked') => {
      const base = "p-1.5 rounded-md transition-colors duration-200";
      const active = item.rating === rating 
        ? (rating === 'liked' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400')
        : 'text-fg-subtle hover:bg-bg-muted hover:text-fg-DEFAULT';
      return `${base} ${active}`;
  }

  return (
    <div 
      className={`
        group relative
        ${isActive ? 'bg-brand/10 border-brand/20' : 'bg-transparent border-transparent hover:bg-white/5'}
        border
        transition-all duration-200 rounded-xl mb-2
        opacity-0 animate-fade-in-up
      `}
      style={{ animationDelay: `${index * 30}ms` }}
    >
      <button onClick={() => onSelect(item.id)} className="w-full text-left p-4 block rounded-xl transition-colors focus:outline-none">
        <h4 className={`font-bold font-display text-sm truncate pr-8 ${isActive ? 'text-brand' : 'text-fg-DEFAULT'}`}>{item.prompt.title}</h4>
        <p className="text-xs text-fg-muted truncate mt-1">
          {getHistoryItemDescription(item)}
        </p>
        <p className="text-[10px] text-fg-subtle mt-2 font-mono opacity-50">{formattedDate}</p>
      </button>
      
      <div className="absolute top-3 right-3 flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-bg-surface/90 backdrop-blur-md border border-bg-muted rounded-lg shadow-xl">
        <button onClick={(e) => { e.stopPropagation(); onShare(item.prompt); }} className="p-1.5 rounded-md text-fg-subtle hover:bg-bg-muted hover:text-brand transition-colors" title="Share">
          <ShareIcon className="h-3.5 w-3.5" />
        </button>
        <div className="w-px h-3 bg-bg-muted mx-0.5"></div>
        <button onClick={(e) => { e.stopPropagation(); onRate(item.id, 'liked'); }} className={ratingButtonClass('liked')} title="Like">
          <ThumbsUpIcon className="h-3.5 w-3.5" />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onRate(item.id, 'disliked'); }} className={ratingButtonClass('disliked')} title="Dislike">
          <ThumbsDownIcon className="h-3.5 w-3.5" />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(item.id); }} className="p-1.5 rounded-md text-fg-subtle hover:bg-red-500/10 hover:text-red-400 transition-colors" title="Delete">
          <TrashIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

interface HistoryListProps {
  history: HistoryItem[];
  activePromptId: string | null;
  onSelect: (id: string) => void;
  onRate: (id: string, rating: Rating) => void;
  onDelete: (id: string) => void;
  onShare: (prompt: SunoPrompt) => void;
  onImport: (items: HistoryItem[]) => void;
  onGoHome?: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, activePromptId, onSelect, onRate, onDelete, onShare, onImport, onGoHome }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const jsonString = JSON.stringify(history, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suno-max-history-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result as string;
        const parsedData = JSON.parse(result);
        onImport(parsedData);
      } catch (error) {
        console.error("Error parsing imported JSON:", error);
        alert("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
    // Reset input value so same file can be selected again if needed
    event.target.value = '';
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden border-l border-white/5 bg-bg-default/40 backdrop-blur-xl">
      
      {/* Branding Header - Desktop Only (Moved from Main) */}
      <div className="p-8 pb-0 text-center border-b border-white/5 bg-bg-surface/20">
        <button 
            onClick={onGoHome} 
            className="inline-flex flex-col items-center gap-4 group focus:outline-none transition-all duration-300 mb-6 w-full"
        >
            <div className="bg-brand/10 p-3 rounded-2xl group-hover:bg-brand/20 transition-colors shadow-lg shadow-brand/5 backdrop-blur-sm border border-white/5 ring-1 ring-white/5 group-hover:ring-brand/30">
                <LogoIcon className="h-10 w-10 text-brand transition-transform duration-700 group-hover:rotate-[360deg]" />
            </div>
            <div>
                <h1 className="font-display text-3xl font-bold tracking-tighter text-fg-DEFAULT group-hover:text-brand transition-colors">
                    SunoForge
                </h1>
                <p className="text-xs text-fg-muted mt-2 max-w-[240px] mx-auto font-light leading-relaxed">
                    Craft the perfect music prompt. Just drop your idea and let AI handle the structure.
                </p>
            </div>
        </button>
      </div>

      <header className="p-4 px-6 border-b border-white/5 flex-shrink-0 flex items-center justify-between bg-bg-surface/10">
          <h2 className="font-display text-sm font-bold text-fg-muted uppercase tracking-widest">History</h2>
          <div className="flex items-center gap-1">
            <button 
                onClick={handleExport}
                className="p-1.5 rounded-lg text-fg-muted hover:bg-white/5 hover:text-brand transition-colors" 
                title="Export History (JSON)"
            >
                <DownloadIcon className="h-4 w-4" />
            </button>
            <button 
                onClick={handleImportClick}
                className="p-1.5 rounded-lg text-fg-muted hover:bg-white/5 hover:text-brand transition-colors" 
                title="Import History (JSON)"
            >
                <UploadIcon className="h-4 w-4" />
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept=".json" 
                className="hidden" 
            />
          </div>
      </header>
      
      {history.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="bg-bg-muted/30 p-4 rounded-full mb-4">
                <SparklesIcon className="h-6 w-6 text-fg-subtle" />
            </div>
            <h3 className="text-base font-semibold text-fg-DEFAULT font-display">No prompts yet</h3>
            <p className="text-sm text-fg-muted mt-2 max-w-[200px]">Create your first masterpiece to see it here.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-bg-surface/5">
            {history.map((item, index) => (
            <HistoryItemRow
                key={item.id}
                item={item}
                isActive={item.id === activePromptId}
                onSelect={onSelect}
                onRate={onRate}
                onDelete={onDelete}
                onShare={onShare}
                index={index}
            />
            ))}
        </div>
      )}
    </div>
  );
};
