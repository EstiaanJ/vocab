// Define your shared types here
export interface Word {
  id: number;
  word: string;
  definition: string;
  usageExample: string;
  synonyms: string[];
  correctSynonym: string; // The correct answer for the synonym test
}

export interface User {
  id: number;
  username: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
