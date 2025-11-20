
import React from 'react';

interface FormFieldProps {
    id: string;
    label: string;
    name: string; 
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    placeholder: string;
    as?: 'input' | 'textarea';
    rows?: number;
    disabled: boolean;
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    maxLength?: number;
    required?: boolean;
}

export const FormField: React.FC<FormFieldProps> = ({ 
    id, 
    label, 
    name, 
    value, 
    onChange, 
    placeholder, 
    as = 'input', 
    rows = 3, 
    disabled, 
    onKeyDown,
    maxLength,
    required = false,
}) => {
    const InputComponent = as;
    const charCount = value.length;
    const isOverLimit = maxLength && charCount > maxLength;
    const isApproachingLimit = maxLength && !isOverLimit && charCount > maxLength * 0.9;

    const countColor = isOverLimit 
        ? 'text-red-400' 
        : isApproachingLimit 
        ? 'text-yellow-400' 
        : 'text-fg-subtle';

    return (
        <div className="group">
            <div className="flex justify-between items-baseline mb-2.5">
                <label htmlFor={id} className="block text-xs font-bold uppercase tracking-widest text-fg-muted group-focus-within:text-brand transition-colors font-display">
                    {label} {required && <span className="text-brand">*</span>}
                </label>
                {maxLength && (
                    <span className={`text-[10px] font-mono transition-colors ${countColor}`}>
                        {charCount}/{maxLength}
                    </span>
                )}
            </div>
            <InputComponent
                id={id}
                name={name}
                value={value}
                onChange={onChange}
                onKeyDown={onKeyDown}
                placeholder={placeholder}
                disabled={disabled}
                rows={rows}
                maxLength={maxLength}
                required={required}
                className="w-full px-5 py-4 bg-bg-surface/50 backdrop-blur-sm border border-bg-muted/80 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand text-fg-DEFAULT placeholder-fg-subtle/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed resize-y text-sm shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] hover:border-bg-muted hover:bg-bg-surface/70"
            />
        </div>
    );
};
