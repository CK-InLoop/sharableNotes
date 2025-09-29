import { useState, useEffect } from 'react';
import { MantineProvider, AppShell, Header, createStyles, Container } from '@mantine/core';
import { NotificationsProvider } from '@mantine/notifications';
import { ModalsProvider } from '@mantine/modals';
import { IconNotes } from '@tabler/icons-react';
import { Note } from './types';
import { getAllNotes, createNote, updateNote, deleteNote, togglePinNote, encryptNoteContent, decryptNoteContent } from './services/storage';
import Editor from './components/Editor';
import NoteList from './components/NoteList';
import aiService from './services/ai';
import { hashPassword } from './utils/encryption';

const useStyles = createStyles((theme) => ({
  appShell: {
    main: {
      backgroundColor: theme.colorScheme === 'dark' ? theme.colors.dark[8] : theme.colors.gray[0],
      padding: 0,
    },
  },
  header: {
    padding: theme.spacing.md,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: `1px solid ${
      theme.colorScheme === 'dark' ? theme.colors.dark[5] : theme.colors.gray[2]
    }`,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing.sm,
    textDecoration: 'none',
    color: theme.colorScheme === 'dark' ? theme.white : theme.black,
    fontWeight: 700,
    fontSize: theme.fontSizes.xl,
  },
  container: {
    height: 'calc(100vh - 60px)',
    display: 'flex',
    flexDirection: 'row',
    '@media (max-width: 768px)': {
      flexDirection: 'column',
    },
  },
  sidebar: {
    width: '300px',
    borderRight: `1px solid ${
      theme.colorScheme === 'dark' ? theme.colors.dark[5] : theme.colors.gray[2]
    }`,
    '@media (max-width: 768px)': {
      width: '100%',
      borderRight: 'none',
      borderBottom: `1px solid ${
        theme.colorScheme === 'dark' ? theme.colors.dark[5] : theme.colors.gray[2]
      }`,
      height: '40vh',
    },
  },
  editor: {
    flex: 1,
    overflow: 'hidden',
  },
}));

function App() {
  const { classes } = useStyles();
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Load notes on initial render
  useEffect(() => {
    const loadedNotes = getAllNotes();
    setNotes(loadedNotes);
    
    // Set the most recent note as active if available
    if (loadedNotes.length > 0) {
      const mostRecentNote = [...loadedNotes].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )[0];
      setActiveNoteId(mostRecentNote.id);
    }
    
    setIsLoading(false);
  }, []);

  // Get the currently active note
  const activeNote = notes.find(note => note.id === activeNoteId) || null;

  // Handle creating a new note
  const handleNewNote = () => {
    const defaultNote: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> = {
      title: 'Untitled Note',
      content: '',
      isPinned: false,
      isEncrypted: false,
    };
    
    const noteId = createNote(defaultNote);
    const newNote = {
      ...defaultNote,
      id: noteId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    setNotes([newNote, ...notes]);
    setActiveNoteId(noteId);
  };

  // Handle saving a note
  const handleSaveNote = async (updatedNote: Partial<Note>) => {
    if (!updatedNote.id) return;
    
    // Generate AI features if this is a new note or content has changed
    if (updatedNote.content && updatedNote.content !== activeNote?.content) {
      try {
        const [summary, tags] = await Promise.all([
          aiService.generateSummary(updatedNote.content),
          aiService.suggestTags(updatedNote.content),
        ]);
        
        updatedNote.summary = summary;
        updatedNote.tags = tags;
      } catch (error) {
        console.error('Failed to generate AI features:', error);
      }
    }
    
    updateNote(updatedNote.id, updatedNote);
    
    setNotes(notes.map(note => 
      note.id === updatedNote.id ? { ...note, ...updatedNote } : note
    ));
  };

  // Handle deleting a note
  const handleDeleteNote = (id: string) => {
    deleteNote(id);
    const newNotes = notes.filter(note => note.id !== id);
    setNotes(newNotes);
    
    // If the active note was deleted, select another note or create a new one
    if (activeNoteId === id) {
      if (newNotes.length > 0) {
        setActiveNoteId(newNotes[0].id);
      } else {
        setActiveNoteId(null);
      }
    }
  };

  // Handle toggling a note's pin status
  const handleTogglePin = (id: string) => {
    togglePinNote(id);
    setNotes(notes.map(note => 
      note.id === id ? { ...note, isPinned: !note.isPinned } : note
    ));
  };

  // Handle searching notes
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // The actual filtering is done in the NoteList component
  };

  // Handle toggling note encryption
  const handleToggleEncryption = async (noteId: string, password?: string): Promise<boolean> => {
    const note = notes.find(n => n.id === noteId);
    if (!note) return false;
    
    if (note.isEncrypted) {
      // Decrypt the note
      const decryptedContent = decryptNoteContent(noteId, password || '');
      if (decryptedContent) {
        updateNote(noteId, {
          content: decryptedContent,
          isEncrypted: false,
          passwordHash: undefined,
        });
        
        setNotes(notes.map(n => 
          n.id === noteId 
            ? { 
                ...n, 
                content: decryptedContent, 
                isEncrypted: false,
                passwordHash: undefined
              } 
            : n
        ));
        
        return true;
      }
      return false;
    } else {
      // Encrypt the note
      if (!password) return false;
      
      const success = encryptNoteContent(noteId, password);
      if (success) {
        const hashedPassword = hashPassword(password);
        updateNote(noteId, {
          isEncrypted: true,
          passwordHash: hashedPassword,
        });
        
        setNotes(notes.map(n => 
          n.id === noteId 
            ? { 
                ...n, 
                isEncrypted: true,
                passwordHash: hashedPassword
              } 
            : n
        ));
        
        return true;
      }
      return false;
    }
  };

  // Filter notes based on search query
  const filteredNotes = searchQuery 
    ? notes.filter(
        note =>
          note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.tags?.some(tag => 
            tag.toLowerCase().includes(searchQuery.toLowerCase())
          )
      )
    : notes;

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <MantineProvider withGlobalStyles withNormalizeCSS>
      <ModalsProvider>
        <NotificationsProvider position="top-right">
          <AppShell
            className={classes.appShell}
            header={
              <Header height={60} className={classes.header}>
                <a href="/" className={classes.logo}>
                  <IconNotes size={28} />
                  <span>Sharable Notes</span>
                </a>
                <div>
                  {/* Add any global actions here */}
                </div>
              </Header>
            }
          >
            <Container fluid className={classes.container}>
              <div className={classes.sidebar}>
                <NoteList
                  notes={filteredNotes}
                  activeNoteId={activeNoteId}
                  onSelectNote={setActiveNoteId}
                  onDeleteNote={handleDeleteNote}
                  onTogglePin={handleTogglePin}
                  onSearch={handleSearch}
                />
              </div>
              <div className={classes.editor}>
                <Editor
                  activeNote={activeNote}
                  onSave={handleSaveNote}
                  onNewNote={handleNewNote}
                  onToggleEncryption={handleToggleEncryption}
                />
              </div>
            </Container>
          </AppShell>
        </NotificationsProvider>
      </ModalsProvider>
    </MantineProvider>
  );
}

export default App;
