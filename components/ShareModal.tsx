
import React, { useState, useCallback } from 'react';
import { CopyIcon, CheckIcon } from './icons';

interface ShareModalProps {
  url: string;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ url, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    });
  }, [url]);

  return (
    <div 
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in-up"
      onClick={onClose}
    >
      <div 
        className="bg-bg-surface border border-bg-muted rounded-lg shadow-2xl p-6 w-full max-w-md animate-fade-in-up"
        style={{ animationDelay: '50ms'}}
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
      >
        <h2 className="font-display text-2xl font-bold text-fg-DEFAULT mb-4">Share Prompt</h2>
        <p className="text-fg-muted mb-6">Anyone with this link can view this generated prompt.</p>
        
        <div className="flex items-center space-x-2">
          <input
            type="text"
            readOnly
            value={url}
            className="w-full p-3 bg-bg-muted/50 border border-bg-muted rounded-lg shadow-inner text-fg-muted font-mono text-sm"
          />
          <button
            onClick={handleCopy}
            className="p-3 bg-brand hover:bg-brand-dark text-black rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-surface focus:ring-brand"
            aria-label={copied ? 'Copied' : 'Copy URL'}
          >
            {copied ? <CheckIcon className="h-6 w-6" /> : <CopyIcon className="h-6 w-6" />}
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-8 w-full p-3 bg-bg-muted hover:bg-bg-muted/80 text-fg-DEFAULT font-bold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-surface focus:ring-fg-subtle"
        >
          Close
        </button>
      </div>
    </div>
  );
};