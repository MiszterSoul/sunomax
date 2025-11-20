
import React, { useState } from 'react';
import { HistoryList } from './HistoryList';
import { ChevronDownIcon, ChevronUpIcon } from './icons';
import type { HistoryItem, Rating, SunoPrompt } from '../types';

interface MobileHistoryAccordionProps {
    history: HistoryItem[];
    activePromptId: string | null;
    onSelect: (id: string) => void;
    onRate: (id: string, rating: Rating) => void;
    onDelete: (id: string) => void;
    onShare: (prompt: SunoPrompt) => void;
    onImport: (items: HistoryItem[]) => void;
}

export const MobileHistoryAccordion: React.FC<MobileHistoryAccordionProps> = (props) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-t-2 border-dashed border-bg-muted/40 pt-8">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between text-left text-fg-DEFAULT hover:text-brand transition-colors rounded-lg p-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                aria-expanded={isOpen}
            >
                <div className="text-center flex-1">
                    <h2 className="font-display text-2xl font-bold">Generation History</h2>
                    <p className="text-fg-muted text-base mt-1">
                        {isOpen ? 'Click to collapse' : 'Click to view your creations'}
                    </p>
                </div>
                {isOpen
                    ? <ChevronUpIcon className="h-6 w-6 flex-shrink-0 ml-2 text-fg-subtle group-hover:text-brand" />
                    : <ChevronDownIcon className="h-6 w-6 flex-shrink-0 ml-2 text-fg-subtle group-hover:text-brand" />}
            </button>

            {isOpen && (
                <div className="mt-4 animate-fade-in-up">
                    <div className="border border-bg-muted bg-bg-surface rounded-lg max-h-96 h-96">
                        <HistoryList {...props} />
                    </div>
                </div>
            )}
        </div>
    );
};
