export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  isPinned: boolean;
  isEncrypted: boolean;
  tags?: string[];
  summary?: string;
  passwordHash?: string;
}

export interface EditorToolbarProps {
  editor: any; // TipTap editor instance
  onSave: () => void;
  onNewNote: () => void;
  onToggleEncryption: () => void;
  isEncrypted: boolean;
}

export interface NoteListProps {
  notes: Note[];
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin: (id: string) => void;
  onSearch: (query: string) => void;
}

export interface AIService {
  generateSummary: (content: string) => Promise<string>;
  suggestTags: (content: string) => Promise<string[]>;
  checkGrammar: (content: string) => Promise<{errors: Array<{message: string, offset: number, length: number}>}>;
  getTermDefinition: (term: string) => Promise<string>;
  translateText: (text: string, targetLanguage: string) => Promise<string>;
}
