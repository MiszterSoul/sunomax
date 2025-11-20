
// Fix: Changed type-only import to a regular import to comply with coding guidelines.
import { GoogleGenAI } from '@google/genai';
import type { SunoPrompt, ReplicatorUserInput } from '../types';
import { formatReplicatorUserInput } from '../utils/formatters';
import { INSTRUMENTAL_RULES_APPENDIX } from '../constants';


export const generateSunoPrompt = async (
    ai: GoogleGenAI, 
    userInput: string, 
    baseStyle: string | undefined, 
    tiredWords: string[] | undefined, 
    systemInstruction: string,
    isInstrumental: boolean
): Promise<SunoPrompt | null> => {
    let finalUserInput = `Create a complete and structured SUNO prompt based on the following details. Flesh out any missing parts creatively:\n\n---\n${userInput}\n---`;

    if (isInstrumental) {
        finalUserInput = `CREATE A PURELY INSTRUMENTAL TRACK (NO VOCALS).\n\n` + finalUserInput;
    }

    if (baseStyle) {
        finalUserInput = `Create a new ${isInstrumental ? 'INSTRUMENTAL ' : ''}SUNO prompt in a similar style to the one provided below, but with a new theme.

Previous Style:
\`\`\`
${baseStyle}
\`\`\`

New Theme/Idea:
${userInput}
`;
    }

    if (tiredWords && tiredWords.length > 0 && !isInstrumental) {
        finalUserInput += `\n\nTo ensure originality, please try to avoid overusing the following words from previous creations: ${tiredWords.join(', ')}.`;
    }

    let finalSystemInstruction = systemInstruction;
    if (isInstrumental) {
        finalSystemInstruction += "\n" + INSTRUMENTAL_RULES_APPENDIX;
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: finalUserInput,
            config: {
                systemInstruction: finalSystemInstruction,
            },
        });
        
        return parseSunoPrompt(response.text);
    } catch (error) {
        console.error("Error generating content:", error);
        throw new Error("Failed to get a response from the AI model.");
    }
};

export const generateReplicatorPrompt = async (
    ai: GoogleGenAI,
    userInput: ReplicatorUserInput,
    systemInstruction: string,
    isInstrumental: boolean
): Promise<SunoPrompt | null> => {
    let formattedInput = formatReplicatorUserInput(userInput);

    if (isInstrumental) {
        formattedInput = `TASK MODIFIER: IGNORE VOCALS. GENERATE AN INSTRUMENTAL SCRIPT ONLY.\n\n` + formattedInput;
    }

    let finalSystemInstruction = systemInstruction;
    if (isInstrumental) {
        finalSystemInstruction += "\n" + INSTRUMENTAL_RULES_APPENDIX;
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: formattedInput,
            config: {
                systemInstruction: finalSystemInstruction,
                tools: [{googleSearch: {}}]
            },
        });
        
        return parseSunoPrompt(response.text);
    } catch (error) {
        console.error("Error generating replicator content:", error);
        throw new Error("Failed to get a response from the AI model for the replicator task.");
    }
};

export const generateVideoPrompt = async (ai: GoogleGenAI, prompt: SunoPrompt): Promise<string> => {
    const cleanLyrics = prompt.lyrics.replace(/^\[.*?\]\s*\n?/gm, '').trim();

    const userInstruction = `
    Based on the following song details, generate a short, cinematic prompt (2-3 sentences) suitable for a text-to-video AI model like Veo. The prompt should capture the mood, imagery, and narrative of the song.

    Song Details:
    - Title: "${prompt.title}"
    - Style Description: "${prompt.style}"
    - Lyrics/Script Snippet:
    ---
    ${cleanLyrics.split('\n').slice(0, 8).join('\n')}
    ---
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: userInstruction,
            config: {
                systemInstruction: 'You are a creative film director and cinematographer. Your prompts are vivid, evocative, and visually focused.',
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error generating video prompt:", error);
        throw new Error("Failed to get a video prompt from the AI model.");
    }
};

export const generateCoverImage = async (ai: GoogleGenAI, prompt: SunoPrompt, count: number = 4): Promise<string[]> => {
    const cleanLyrics = prompt.lyrics.replace(/^\[.*?\]\s*\n?/gm, '').trim().slice(0, 500);
    const imagePrompt = `Album cover art for a song titled "${prompt.title}". 
    Style: ${prompt.style}. 
    Mood/Atmosphere based on lyrics: ${cleanLyrics}. 
    High quality, artistic, creative design, 4k resolution, minimalistic typography if any.`;

    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: imagePrompt,
            config: {
                numberOfImages: count,
                outputMimeType: 'image/jpeg',
                aspectRatio: '1:1',
            },
        });
        
        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error("No images generated");
        }

        return response.generatedImages.map(img => {
            if (img.image?.imageBytes) {
                return `data:image/jpeg;base64,${img.image.imageBytes}`;
            }
            return '';
        }).filter(Boolean);

    } catch (error) {
        console.error("Error generating cover image:", error);
        throw new Error("Failed to generate image.");
    }
};


const parseWithCodeblocks = (text: string): SunoPrompt | null => {
    // Updated regex to consume optional language identifiers (e.g. ```text)
    const createRegex = (section: string) => new RegExp(`${section}:\\s*\`\`\`(?:[^\\n]*\\s)?([\\s\\S]*?)\\s*\`\`\``, 'i');

    const basedOnMatch = text.match(createRegex('Based On'));
    const lyricsMatch = text.match(createRegex('Lyrics'));
    const styleMatch = text.match(createRegex('Style'));
    const negativeStyleMatch = text.match(createRegex('Negative Style'));
    const titleMatch = text.match(createRegex('Title'));

    if (lyricsMatch && styleMatch && titleMatch) {
        return {
            basedOn: basedOnMatch ? basedOnMatch[1].trim() : undefined,
            lyrics: lyricsMatch[1].trim(),
            style: styleMatch[1].trim(),
            negativeStyle: negativeStyleMatch ? negativeStyleMatch[1].trim() : undefined,
            title: titleMatch[1].trim(),
        };
    }
    return null;
}

const parseWithBrackets = (text: string): SunoPrompt | null => {
    const titleMatch = text.match(/\[Title:\s*([^\]]+)\]/i);
    const lyricsMatch = text.match(/\[Lyrics\]([\s\S]*?)\[Style\]/i);
    const styleMatch = text.match(/\[Style\]([\s\S]*?)(?=\[Negative Style\]|$)/i);
    const negativeStyleMatch = text.match(/\[Negative Style\]([\s\S]*)/i);

    if (lyricsMatch && styleMatch && titleMatch) {
        // Updated cleaner to remove language identifiers like ```text
        const cleanContent = (str: string) => str.replace(/```(?:[\w-]*\s)?/g, '').replace(/```/g, '').trim();

        return {
            lyrics: cleanContent(lyricsMatch[1]),
            style: cleanContent(styleMatch[1]),
            negativeStyle: negativeStyleMatch ? cleanContent(negativeStyleMatch[1]) : undefined,
            title: titleMatch[1].trim(),
        };
    }
    return null;
}

const parseWithStandaloneBrackets = (text: string): SunoPrompt | null => {
    if (!text.match(/^\s*\[[A-Z0-9\s]+\]/im)) {
        return null; // Quick exit if it doesn't look like this format
    }

    const sections = text.split(/(?=\s*^\[[A-Z0-9\s]+\])/im).filter(s => s.trim() !== '');

    let title: string | null = null;
    let basedOn: string | undefined = undefined;
    const lyricsParts: string[] = [];
    let style: string | null = null;
    let negativeStyle: string | undefined = undefined;

    for (const section of sections) {
        const trimmedSection = section.trim();
        const headerMatch = trimmedSection.match(/^\[([A-Z0-9\s]+)\]/i);
        if (!headerMatch) continue;

        const header = headerMatch[1].trim().toUpperCase().replace(/\s/g, '');
        const content = trimmedSection.substring(headerMatch[0].length).trim();

        if (header === 'TITLE') {
            title = content;
        } else if (header === 'BASEDON') {
            basedOn = content;
        } else if (header === 'STYLE') {
            style = content;
        } else if (header === 'NEGATIVESTYLE') {
            negativeStyle = content;
        } else {
            lyricsParts.push(trimmedSection);
        }
    }

    if (style) {
        const styleLines = style.split('\n');
        const negStyleLineIndex = styleLines.findIndex(line =>
            line.trim().toLowerCase().startsWith('negative style:')
        );

        if (negStyleLineIndex !== -1) {
            if (!negativeStyle) { 
                negativeStyle = styleLines.slice(negStyleLineIndex).join('\n')
                    .replace(/^Negative Style:/i, '').trim();
            }
            style = styleLines.slice(0, negStyleLineIndex).join('\n').trim();
        }
    }

    if (title && lyricsParts.length > 0 && style) {
        return {
            basedOn: basedOn,
            title: title,
            lyrics: lyricsParts.join('\n\n').trim(),
            style: style,
            negativeStyle: negativeStyle,
        };
    }
    
    return null;
};

const parseWithMarkdownBold = (text: string): SunoPrompt | null => {
    const extractSection = (sectionName: string, text: string): string | null => {
        const regex = new RegExp(
            `\\*\\*${sectionName}:\\*\\*\\s*([\\s\\S]*?)(?=\\n*\\*\\*(?:Based On|Title|Lyrics|Style|Negative Style):\\*\\*|$)`,
            'i'
        );
        const match = text.match(regex);
        return match ? match[1].trim() : null;
    };
    
    const basedOn = extractSection('Based On', text);
    const title = extractSection('Title', text);
    const lyrics = extractSection('Lyrics', text);
    const style = extractSection('Style', text);
    const negativeStyle = extractSection('Negative Style', text);

    if (title && lyrics && style) {
        return {
            basedOn: basedOn || undefined,
            title,
            lyrics,
            style,
            negativeStyle: negativeStyle || undefined,
        };
    }

    return null;
};

const parseAsJson = (text: string): SunoPrompt | null => {
    try {
        const jsonMatch = text.match(/```(json)?\s*([\s\S]*?)\s*```/s);
        const stringToParse = jsonMatch ? jsonMatch[2] : text;
        const data = JSON.parse(stringToParse);
        
        const keys = Object.keys(data);
        const basedOnKey = keys.find(k => k.toLowerCase().replace(/[\s_]/g, '') === 'basedon');
        const titleKey = keys.find(k => k.toLowerCase() === 'title');
        const lyricsKey = keys.find(k => k.toLowerCase() === 'lyrics');
        const styleKey = keys.find(k => k.toLowerCase() === 'style');
        const negativeStyleKey = keys.find(k => k.toLowerCase().replace(/[\s_]/g, '') === 'negativestyle');

        const title = titleKey ? data[titleKey] : null;
        const lyrics = lyricsKey ? data[lyricsKey] : null;
        const style = styleKey ? data[styleKey] : null;
        const basedOn = basedOnKey ? data[basedOnKey] : undefined;
        const negativeStyle = negativeStyleKey ? data[negativeStyleKey] : undefined;

        if (typeof title === 'string' && typeof lyrics === 'string' && typeof style === 'string') {
            return {
                basedOn,
                title,
                lyrics,
                style,
                negativeStyle: typeof negativeStyle === 'string' ? negativeStyle : undefined,
            };
        }
    } catch (e) {}
    return null;
};


export const parseSunoPrompt = (text: string): SunoPrompt | null => {
    const parsers = [
        parseWithCodeblocks,
        parseWithBrackets,
        parseWithStandaloneBrackets,
        parseWithMarkdownBold,
        parseAsJson,
    ];

    for (const parser of parsers) {
        const result = parser(text);
        if (result) {
            return result;
        }
    }

    console.error("Failed to parse required sections from prompt with any known format:", text);
    return null;
};
