import { Note } from '../types';
import { encryptNote, decryptNote } from '../utils/encryption';

const STORAGE_KEY = 'sharable-notes';

const getNotes = (): Note[] => {
  const notesJson = localStorage.getItem(STORAGE_KEY);
  return notesJson ? JSON.parse(notesJson) : [];
};

const saveNotes = (notes: Note[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
};

export const createNote = (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'isPinned' | 'isEncrypted'>): string => {
  const notes = getNotes();
  const newNote: Note = {
    ...note,
    id: Date.now().toString(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isPinned: false,
    isEncrypted: false,
  };
  
  notes.push(newNote);
  saveNotes(notes);
  return newNote.id;
};

export const updateNote = (id: string, updates: Partial<Note>): void => {
  const notes = getNotes();
  const noteIndex = notes.findIndex(note => note.id === id);
  
  if (noteIndex !== -1) {
    notes[noteIndex] = {
      ...notes[noteIndex],
      ...updates,
      updatedAt: Date.now(),
    };
    saveNotes(notes);
  }
};

export const deleteNote = (id: string): void => {
  const notes = getNotes().filter(note => note.id !== id);
  saveNotes(notes);
};

export const getNoteById = (id: string): Note | undefined => {
  return getNotes().find(note => note.id === id);
};

export const getAllNotes = (): Note[] => {
  return getNotes();
};

export const searchNotes = (query: string): Note[] => {
  if (!query.trim()) return getNotes();
  
  const searchTerm = query.toLowerCase();
  return getNotes().filter(
    note =>
      note.title.toLowerCase().includes(searchTerm) ||
      note.content.toLowerCase().includes(searchTerm)
  );
};

export const togglePinNote = (id: string): void => {
  const notes = getNotes();
  const noteIndex = notes.findIndex(note => note.id === id);
  
  if (noteIndex !== -1) {
    notes[noteIndex].isPinned = !notes[noteIndex].isPinned;
    saveNotes(notes);
  }
};

export const encryptNoteContent = (noteId: string, password: string): boolean => {
  const note = getNoteById(noteId);
  if (!note) return false;
  
  const encryptedContent = encryptNote(note.content, password);
  updateNote(noteId, {
    content: encryptedContent,
    isEncrypted: true,
    passwordHash: password ? password : undefined,
  });
  
  return true;
};

export const decryptNoteContent = (noteId: string, password: string): string | null => {
  const note = getNoteById(noteId);
  if (!note || !note.isEncrypted) return null;
  
  try {
    return decryptNote(note.content, password);
  } catch (error) {
    console.error('Failed to decrypt note:', error);
    return null;
  }
};
