
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { PROMPT_CONFIGURATIONS, STOP_WORDS } from './constants';
import { generateSunoPrompt, generateReplicatorPrompt } from './services/geminiService';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { HistoryItem, SunoPrompt, Rating, UserPromptInput, StandardUserInput, ReplicatorUserInput } from './types';
import { formatStandardUserInput, formatReplicatorUserInput } from './utils/formatters';
import { PromptInput } from './components/PromptInput';
import { ReplicatorInput } from './components/ReplicatorInput';
import { PromptDisplay } from './components/PromptDisplay';
import { HistoryList } from './components/HistoryList';
import { LogoIcon } from './components/icons';
import { GeneratingIndicator } from './components/GeneratingIndicator';
import { SharedPromptView } from './components/SharedPromptView';
import { ShareModal } from './components/ShareModal';
import { FloatingCopyBar } from './components/FloatingCopyBar';
import { ConfigSelector } from './components/ConfigSelector';
import { MobileHistoryAccordion } from './components/MobileHistoryAccordion';

const isReplicatorInput = (input: UserPromptInput): input is ReplicatorUserInput => {
    return input.mode === 'replicator';
}

const App: React.FC = () => {
  const [history, setHistory] = useLocalStorage<HistoryItem[]>('suno-prompt-history', []);
  const [activePromptId, setActivePromptId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [sharedPromptData, setSharedPromptData] = useState<SunoPrompt | null>(null);
  const [shareModalUrl, setShareModalUrl] = useState<string | null>(null);
  const [activeConfigKey, setActiveConfigKey] = useState<string>(PROMPT_CONFIGURATIONS[0].key);
  const [isInstrumental, setIsInstrumental] = useState<boolean>(false);
  const [mainInputKey, setMainInputKey] = useState(Date.now());
  const [mainInitialData, setMainInitialData] = useState<StandardUserInput | undefined>(undefined);
  const [mainInitialReplicatorData, setMainInitialReplicatorData] = useState<ReplicatorUserInput | undefined>(undefined);


  useEffect(() => {
    const handleHashChange = () => {
        const hash = window.location.hash;
        if (hash.startsWith('#share/')) {
            try {
                const encodedData = hash.substring('#share/'.length);
                const jsonString = atob(encodedData);
                const promptData = JSON.parse(jsonString) as SunoPrompt;
                setSharedPromptData(promptData);
            } catch (e) {
                console.error("Failed to parse shared prompt data from URL", e);
                window.location.hash = ''; // Clear invalid hash
            }
        } else {
            setSharedPromptData(null);
        }
    }

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Check on initial load

    return () => {
        window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Effect for dynamic theming
  useEffect(() => {
    const themeClass = `theme-${activeConfigKey}`;
    document.documentElement.className = themeClass;
  }, [activeConfigKey]);

  const ai = useMemo(() => {
    if (!process.env.API_KEY) {
      return null;
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }, []);

  const activePrompt = useMemo(() => history.find(item => item.id === activePromptId) || null, [history, activePromptId]);

  const getTiredWords = useCallback((history: HistoryItem[], count = 20): string[] => {
    const wordCounts = new Map<string, number>();

    history.forEach(item => {
        if (!isReplicatorInput(item.userInput)) {
            const text = `${item.prompt.lyrics} ${item.prompt.style}`;
            const words = text.toLowerCase().match(/\b(\w+)\b/g) || [];

            words.forEach(word => {
                if (!STOP_WORDS.has(word) && isNaN(parseInt(word))) {
                    wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
                }
            });
        }
    });

    return Array.from(wordCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, count)
        .map(entry => entry[0]);
  }, []);

  const handleGeneration = useCallback(async (
    userInputObject: UserPromptInput,
    baseStyle?: string
  ): Promise<boolean> => {
    if (!ai) {
      setError("API Key is not configured. Please set the API_KEY environment variable.");
      return false;
    }
    setIsLoading(true);
    setError(null);
    if (!baseStyle) {
      setActivePromptId(null);
    }
    
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const activeConfig = PROMPT_CONFIGURATIONS.find(c => c.key === activeConfigKey);
      if (!activeConfig) {
          throw new Error("Invalid prompt configuration selected.");
      }

      let parsedPrompt: SunoPrompt | null;
      if (isReplicatorInput(userInputObject)) {
        parsedPrompt = await generateReplicatorPrompt(ai, userInputObject, activeConfig.prompt, isInstrumental);
      } else {
        const formattedInput = formatStandardUserInput(userInputObject);
        const tiredWords = getTiredWords(history);
        parsedPrompt = await generateSunoPrompt(ai, formattedInput, baseStyle, tiredWords, activeConfig.prompt, isInstrumental);
      }

      if (parsedPrompt) {
        const newItem: HistoryItem = {
          id: `item-${Date.now()}`,
          prompt: parsedPrompt,
          userInput: userInputObject,
          rating: 'none',
          createdAt: new Date().toISOString(),
          configKey: activeConfigKey,
        };
        setHistory(prev => [newItem, ...prev]);
        setActivePromptId(newItem.id);
        if (!baseStyle) {
          setMainInitialData(undefined);
          setMainInitialReplicatorData(undefined);
        }
        return true;
      } else {
        throw new Error(`Failed to parse the generated prompt. The format may be incorrect.`);
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [ai, setHistory, history, getTiredWords, activeConfigKey, isInstrumental]);


  const handleSelectHistory = useCallback((id: string) => {
    setActivePromptId(id);
    const selectedItem = history.find(item => item.id === id);
    if (selectedItem) {
        // We check if the config key exists in current configs, otherwise default to producer
        const configExists = PROMPT_CONFIGURATIONS.some(c => c.key === selectedItem.configKey);
        setActiveConfigKey(configExists ? selectedItem.configKey : PROMPT_CONFIGURATIONS[0].key);
        
        if(isReplicatorInput(selectedItem.userInput)) {
          setMainInitialReplicatorData(selectedItem.userInput);
          setMainInitialData(undefined);
        } else {
          setMainInitialData(selectedItem.userInput);
          setMainInitialReplicatorData(undefined);
        }
        setMainInputKey(Date.now());
    }
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [history]);

  const handleUpdateRating = useCallback((id: string, rating: Rating) => {
    setHistory(prev => prev.map(item => item.id === id ? { ...item, rating: item.rating === rating ? 'none' : rating } : item));
  }, [setHistory]);

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    if (activePromptId === id) {
      setActivePromptId(null);
    }
  }, [activePromptId, setHistory]);
  
  const handleImportHistory = useCallback((importedData: HistoryItem[]) => {
    if (!Array.isArray(importedData)) {
        alert("Invalid history file format.");
        return;
    }
    
    setHistory(prev => {
        const currentIds = new Set(prev.map(p => p.id));
        // Filter out any items that are already present or invalid
        const validNewItems = importedData.filter(item => 
            item && item.id && item.prompt && !currentIds.has(item.id)
        );
        
        if (validNewItems.length === 0) return prev;

        // Merge and sort by date (newest first)
        return [...prev, ...validNewItems].sort((a, b) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    });
    alert("History imported successfully!");
  }, [setHistory]);

  const handleGenerateFollowUp = useCallback((userInputObject: StandardUserInput): Promise<boolean> => {
    if(activePrompt) {
        const followUpInput: UserPromptInput = {
            ...userInputObject,
            mode: 'standard',
        };
        return handleGeneration(followUpInput, activePrompt.prompt.style);
    }
    return Promise.resolve(false); // Indicate failure if no active prompt
  },[activePrompt, handleGeneration]);

  const handleGoHome = useCallback(() => {
    setActivePromptId(null);
    setMainInitialData(undefined);
    setMainInitialReplicatorData(undefined);
    setMainInputKey(Date.now());
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleShare = useCallback((prompt: SunoPrompt) => {
    const jsonString = JSON.stringify(prompt);
    const encodedData = btoa(jsonString);
    const url = `${window.location.origin}${window.location.pathname}#share/${encodedData}`;
    setShareModalUrl(url);
  }, []);

  const handleGoToCreator = () => {
    window.location.hash = '';
  };

  if (sharedPromptData) {
    return <SharedPromptView prompt={sharedPromptData} onGoToCreator={handleGoToCreator} />;
  }

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden relative isolate bg-bg-default">
        
      {/* Ambient Background Blobs */}
      <div className="fixed -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-[var(--blob-color-1)] blur-[120px] animate-drift mix-blend-screen -z-10 pointer-events-none"></div>
      <div className="fixed top-[40%] -right-[10%] w-[60%] h-[60%] rounded-full bg-[var(--blob-color-2)] blur-[100px] animate-drift-reverse mix-blend-screen -z-10 pointer-events-none"></div>
      
      {/* Subtle Grid Overlay */}
      <div className="fixed inset-0 bg-grid-white/[0.02] pointer-events-none -z-10"></div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto pb-24 relative z-0 custom-scrollbar">
        <div className="container mx-auto max-w-4xl w-full px-6 py-12 flex-1">
          
          {/* Mobile Header (Visible only on mobile/tablet) */}
          <header className="mb-12 text-center md:hidden">
              <div className="animate-fade-in-up inline-block">
                  <button type="button" onClick={handleGoHome} className="inline-flex items-center gap-4 group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-xl p-1 -ml-1 transition-all duration-300">
                      <div className="bg-brand/10 p-2.5 rounded-xl group-hover:bg-brand/20 transition-colors shadow-lg shadow-brand/5 backdrop-blur-sm border border-white/5">
                        <LogoIcon className="h-8 w-8 text-brand transition-transform duration-500 group-hover:rotate-180" />
                      </div>
                      <h1 className="font-display text-4xl font-bold tracking-tighter text-fg-DEFAULT">
                          SunoForge
                      </h1>
                  </button>
              </div>
            <p className="text-lg text-fg-muted max-w-xl mx-auto mt-6 animate-fade-in-up leading-relaxed font-light" style={{ animationDelay: '100ms' }}>
              Craft the perfect music prompt.
            </p>
          </header>
          
          {/* Desktop Header is now moved to the Sidebar for space efficiency */}
          <div className="hidden md:block mb-8">
             {/* Spacer or secondary title if needed, otherwise kept clean */}
          </div>

          {!isLoading ? (
            <section className="mb-12 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <ConfigSelector 
                  configurations={PROMPT_CONFIGURATIONS}
                  selectedKey={activeConfigKey}
                  onSelect={setActiveConfigKey}
                  isInstrumental={isInstrumental}
                  onToggleInstrumental={setIsInstrumental}
              />
              <div className="mt-10">
                {activeConfigKey === 'replicator' ? (
                    <ReplicatorInput
                    key={mainInputKey}
                    onGenerate={handleGeneration}
                    isLoading={isLoading}
                    initialData={mainInitialReplicatorData}
                    />
                ) : (
                    <PromptInput 
                        key={mainInputKey}
                        onGenerate={handleGeneration} 
                        isLoading={isLoading}
                        initialData={mainInitialData}
                    />
                )}
              </div>
            </section>
          ) : (
            <GeneratingIndicator />
          )}

          {error && !isLoading && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-6 py-4 rounded-xl animate-fade-in-up backdrop-blur-md" role="alert">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <strong className="font-bold">Generation Error</strong>
                  </div>
                  <pre className="whitespace-pre-wrap font-mono text-sm opacity-80">{error}</pre>
              </div>
          )}
          
          {!ai && !isLoading && (
               <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 px-6 py-4 rounded-xl animate-fade-in-up backdrop-blur-md" role="alert">
                  <strong className="font-bold block mb-1">Configuration Needed</strong>
                  <span className="opacity-90">API_KEY environment variable is not set. The app cannot connect to the Gemini API.</span>
              </div>
          )}

          {activePrompt && !isLoading && (
            <section className="animate-fade-in-up border-t border-bg-muted/50 pt-4 mt-8">
              <PromptDisplay 
                prompt={activePrompt.prompt} 
                onGenerateFollowUp={handleGenerateFollowUp} 
                isLoading={isLoading}
                ai={ai}
              />
            </section>
          )}

           {/* Mobile History */}
          <div className="md:hidden mt-12">
             <MobileHistoryAccordion
                history={history}
                activePromptId={activePromptId}
                onSelect={handleSelectHistory}
                onRate={handleUpdateRating}
                onDelete={handleDeleteHistory}
                onShare={handleShare}
                onImport={handleImportHistory}
            />
          </div>
        </div>
      </main>

      {/* History Panel - Desktop */}
      <aside className="hidden md:flex w-full h-full md:w-[380px] lg:w-[420px] flex-col z-10 shadow-2xl">
        <HistoryList
            history={history}
            activePromptId={activePromptId}
            onSelect={handleSelectHistory}
            onRate={handleUpdateRating}
            onDelete={handleDeleteHistory}
            onShare={handleShare}
            onImport={handleImportHistory}
            onGoHome={handleGoHome}
          />
      </aside>

      {activePrompt && !isLoading && <FloatingCopyBar prompt={activePrompt.prompt} />}
      {shareModalUrl && <ShareModal url={shareModalUrl} onClose={() => setShareModalUrl(null)} />}
    </div>
  );
};

export default App;
