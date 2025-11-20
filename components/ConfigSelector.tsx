
import React, { useRef, useEffect } from 'react';
import { WaveformIcon, BoltIcon, NetworkIcon, MusicNoteIcon } from './icons';

interface Config {
    key: string;
    name: string;
    description: string;
    prompt: string;
}

interface ConfigSelectorProps {
    configurations: Config[];
    selectedKey: string;
    onSelect: (key: string) => void;
    isInstrumental: boolean;
    onToggleInstrumental: (value: boolean) => void;
}

const SpotlightCard: React.FC<{ 
    config: Config; 
    isSelected: boolean; 
    onClick: () => void; 
}> = ({ config, isSelected, onClick }) => {
    const divRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!divRef.current) return;
        const rect = divRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        divRef.current.style.setProperty('--mouse-x', `${x}px`);
        divRef.current.style.setProperty('--mouse-y', `${y}px`);
    };

    const getIcon = () => {
        switch(config.key) {
            case 'producer': return <WaveformIcon className="w-8 h-8" />;
            case 'maverick': return <BoltIcon className="w-8 h-8" />;
            case 'replicator': return <NetworkIcon className="w-8 h-8" />;
            default: return <WaveformIcon className="w-8 h-8" />;
        }
    };

    return (
        <div 
            ref={divRef}
            onClick={onClick}
            onMouseMove={handleMouseMove}
            className={`
                relative group rounded-2xl border cursor-pointer overflow-hidden transition-all duration-300
                spotlight-card
                ${isSelected 
                    ? 'bg-bg-surface/80 border-brand shadow-[0_0_30px_-10px_rgba(var(--color-brand),0.3)] scale-[1.02]' 
                    : 'bg-bg-surface/30 border-white/10 hover:bg-bg-surface/50 hover:border-white/20'}
            `}
        >
            {/* Spotlight Effect Layer */}
            <div 
                className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                    background: `radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), rgba(var(--color-brand), 0.15), transparent 40%)`
                }}
            />
            
            <div className="relative p-6 h-full flex flex-col">
                <div className={`
                    w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300
                    ${isSelected 
                        ? 'bg-brand text-white shadow-lg shadow-brand/20' 
                        : 'bg-white/5 text-fg-muted group-hover:text-fg-DEFAULT group-hover:bg-white/10'}
                `}>
                    {getIcon()}
                </div>
                
                <h4 className={`font-display font-bold text-xl tracking-tight mb-2 transition-colors ${isSelected ? 'text-brand' : 'text-fg-DEFAULT'}`}>
                    {config.name}
                </h4>
                <p className="text-sm text-fg-muted leading-relaxed font-light">
                    {config.description}
                </p>

                {/* Active indicator dot */}
                {isSelected && (
                    <div className="absolute top-4 right-4 w-2 h-2 bg-brand rounded-full shadow-[0_0_10px_rgba(var(--color-brand),0.8)] animate-pulse" />
                )}
            </div>
        </div>
    );
};

export const ConfigSelector: React.FC<ConfigSelectorProps> = ({ 
    configurations, 
    selectedKey, 
    onSelect,
    isInstrumental,
    onToggleInstrumental
}) => {
    return (
        <div className="mb-12 space-y-8">
            <div>
                 <h3 className="flex items-center gap-2 text-xs font-bold text-fg-muted mb-6 uppercase tracking-widest font-display opacity-70">
                    <span className="w-2 h-px bg-fg-muted"></span>
                    1. Select Persona
                    <span className="flex-1 h-px bg-fg-muted/20"></span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {configurations.map((config) => (
                        <SpotlightCard
                            key={config.key}
                            config={config}
                            isSelected={selectedKey === config.key}
                            onClick={() => onSelect(config.key)}
                        />
                    ))}
                </div>
            </div>

            <div className="pt-2">
                <label 
                    className={`
                        relative flex items-center justify-between p-1 pr-2 rounded-2xl cursor-pointer transition-all duration-500 group
                        bg-bg-surface/20 border overflow-hidden backdrop-blur-sm
                        ${isInstrumental 
                            ? 'border-brand/50 shadow-[0_0_40px_-10px_rgba(var(--color-brand),0.15)]' 
                            : 'border-white/10 hover:border-white/20'}
                    `}
                >
                    {/* Animated background fill for instrumental mode */}
                    <div className={`absolute inset-0 bg-gradient-to-r from-brand/20 to-transparent transition-transform duration-500 ease-out origin-left ${isInstrumental ? 'scale-x-100' : 'scale-x-0'}`} />
                    
                    <div className="relative flex items-center gap-6 p-4 z-10">
                         <div className={`
                            w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500
                            ${isInstrumental ? 'bg-brand text-white rotate-12' : 'bg-white/5 text-fg-subtle group-hover:text-fg-DEFAULT'}
                         `}>
                            <MusicNoteIcon className="w-6 h-6" />
                         </div>
                         <div>
                             <h3 className={`font-display font-bold text-lg transition-colors tracking-tight ${isInstrumental ? 'text-brand' : 'text-fg-DEFAULT'}`}>
                                 Instrumental Mode
                             </h3>
                             <p className="text-xs text-fg-muted mt-0.5 font-light opacity-80">
                                 Disable vocals • Focus on composition • Pure audio
                             </p>
                         </div>
                    </div>

                    <div className="relative z-10 mr-4">
                        <input 
                            type="checkbox" 
                            className="sr-only" 
                            checked={isInstrumental}
                            onChange={(e) => onToggleInstrumental(e.target.checked)}
                        />
                        {/* Custom Switch Design */}
                        <div className={`
                            w-16 h-9 rounded-full transition-all duration-300 ease-in-out shadow-inner border
                            ${isInstrumental ? 'bg-brand border-brand' : 'bg-black/40 border-white/10'}
                        `}>
                            <div className={`
                                absolute top-[6px] left-[6px] w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                                ${isInstrumental ? 'translate-x-7' : 'translate-x-0'}
                            `}></div>
                        </div>
                    </div>
                </label>
            </div>
        </div>
    );
};
