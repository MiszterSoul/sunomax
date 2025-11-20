import type { StandardUserInput, ReplicatorUserInput } from '../types';

export const formatStandardUserInput = (input: StandardUserInput): string => {
  const parts = [];
  if (input.theme) parts.push(`Theme/Idea: ${input.theme}`);
  if (input.title) parts.push(`Title: ${input.title}`);
  if (input.style) parts.push(`Style Details: ${input.style}`);
  if (input.lyrics) parts.push(`Lyrics:\n${input.lyrics}`);
  return parts.join('\n\n');
};

export const formatReplicatorUserInput = (input: ReplicatorUserInput): string => {
  let prompt = `TASK: ${input.task.toUpperCase()}\n\n`;

  input.sources.forEach((source, index) => {
    prompt += `SOURCE_${index + 1}_URL: ${source.url}\n`;
    if(source.context) {
        prompt += `SOURCE_${index + 1}_CONTEXT: ${source.context}\n`;
    }
  });

  if (input.newTheme) {
    prompt += `\nNEW_SONG_THEME: ${input.newTheme}\n`;
  }

  return prompt;
};
