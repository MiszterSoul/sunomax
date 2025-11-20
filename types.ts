

export type Rating = 'liked' | 'disliked' | 'none';

export interface SunoPrompt {
  basedOn?: string;
  lyrics: string;
  style: string;
  negativeStyle?: string;
  title: string;
}

export interface StandardUserInput {
  mode: 'standard';
  theme: string;
  title: string;
  style: string;
  lyrics: string;
}

export interface ReplicatorSource {
  id: number;
  url: string;
  context: string;
}

export type ReplicatorTask = 'replicate' | 'inspire' | 'blend';

export interface ReplicatorUserInput {
    mode: 'replicator';
    sources: ReplicatorSource[];
    task: ReplicatorTask;
    newTheme?: string;
}

export type UserPromptInput = StandardUserInput | ReplicatorUserInput;


export interface HistoryItem {
  id: string;
  prompt: SunoPrompt;
  userInput: UserPromptInput;
  rating: Rating;
  createdAt: string;
  configKey: string;
}
