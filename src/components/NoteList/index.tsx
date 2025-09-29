import { useState, useEffect, MouseEvent, ChangeEvent } from 'react';
import { Note } from '../../types';
import { ActionIcon, TextInput, Group, Text, Paper, ScrollArea, Badge } from '@mantine/core';
import { IconPin, IconPinFilled, IconSearch, IconTrash } from '@tabler/icons-react';

type NoteListProps = {
  notes: Note[];
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin: (id: string) => void;
  onSearch: (query: string) => void;
};

const NoteList = ({
  notes,
  activeNoteId,
  onSelectNote,
  onDeleteNote,
  onTogglePin,
  onSearch,
}: NoteListProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);

  // Filter notes based on search query and pin status
  useEffect(() => {
    onSearch(searchQuery);
    
    const filtered = [...notes].sort((a, b) => {
      // Pinned notes first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      
      // Then sort by last updated
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    
    setFilteredNotes(filtered);
  }, [notes, searchQuery]);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getPreview = (content: string) => {
    // Remove HTML tags and limit length
    const text = content.replace(/<[^>]*>?/gm, '');
    return text.length > 100 ? text.substring(0, 100) + '...' : text;
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '1rem', borderBottom: '1px solid #e9ecef' }}>
        <TextInput
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
          leftSection={<IconSearch size={16} />}
          variant="filled"
          radius="md"
          size="sm"
        />
      </div>
      
      <ScrollArea style={{ flex: 1, padding: '0.5rem' }}>
        {filteredNotes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            {searchQuery ? 'No matching notes found' : 'No notes yet. Create a new note to get started!'}
          </div>
        ) : (
          filteredNotes.map((note) => (
            <Paper
              key={note.id}
              onClick={() => onSelectNote(note.id)}
              shadow={activeNoteId === note.id ? 'sm' : 'none'}
              p="md"
              mb="xs"
              style={{
                borderRadius: 'var(--mantine-radius-md)',
                backgroundColor: activeNoteId === note.id
                  ? 'var(--mantine-color-gray-1)'
                  : 'transparent',
                border: `1px solid ${
                  activeNoteId === note.id
                    ? 'var(--mantine-color-blue-3)'
                    : 'var(--mantine-color-gray-3)'
                }`,
                cursor: 'pointer',
                transition: 'background-color 0.2s ease',
              }}
              onMouseEnter={(e: MouseEvent<HTMLDivElement>) => {
                e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-0)';
              }}
              onMouseLeave={(e: MouseEvent<HTMLDivElement>) => {
                e.currentTarget.style.backgroundColor = activeNoteId === note.id
                  ? 'var(--mantine-color-gray-1)'
                  : 'transparent';
              }}
            >
              <Group justify="space-between" wrap="nowrap" gap="xl">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Group justify="space-between" wrap="nowrap">
                    <Text 
                      fw={600}
                      style={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {note.title || 'Untitled Note'}
                    </Text>
                    <ActionIcon
                      onClick={(e: MouseEvent) => {
                        e.stopPropagation();
                        onTogglePin(note.id);
                      }}
                      size="sm"
                      variant="subtle"
                      color={note.isPinned ? 'yellow' : 'gray'}
                    >
                      {note.isPinned ? <IconPinFilled size={16} /> : <IconPin size={16} />}
                    </ActionIcon>
                  </Group>
                  
                  <Text
                    size="sm"
                    color="dimmed"
                    style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      marginTop: '0.25rem',
                    }}
                  >
                    {getPreview(note.content)}
                  </Text>
                  
                  <Group gap="xs" mt="xs">
                    <Text size="xs" color="dimmed">
                      {formatDate(note.updatedAt)}
                    </Text>
                    {note.isEncrypted && (
                      <Badge size="xs" color="red" variant="outline">
                        Encrypted
                      </Badge>
                    )}
                    {note.tags?.slice(0, 2).map((tag) => (
                      <Badge key={tag} size="xs" variant="outline">
                        {tag}
                      </Badge>
                    ))}
                    {note.tags && note.tags.length > 2 && (
                      <Badge size="xs" variant="light">
                        +{note.tags.length - 2} more
                      </Badge>
                    )}
                  </Group>
                  <Text
                    size="sm"
                    c="dimmed"
                    style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      marginTop: '0.25rem',
                    }}
                  >
                    {getPreview(note.content)}
                  </Text>
                  
                  <Group gap="xs" mt="xs">
                    <Text size="xs" c="dimmed">
                      {formatDate(note.updatedAt)}
                    </Text>
                    {note.isEncrypted && (
                      <Badge size="xs" color="red" variant="outline">
                        Encrypted
                      </Badge>
                    )}
                    {note.tags?.slice(0, 2).map((tag: string) => (
                      <Badge key={tag} size="xs" variant="outline">
                        {tag}
                      </Badge>
                    ))}
                    {note.tags && note.tags.length > 2 && (
                      <Badge size="xs" variant="light">
                        +{note.tags.length - 2} more
                      </Badge>
                    )}
                  </Group>
                </div>
                
                <ActionIcon
                  onClick={(e: MouseEvent) => {
                    e.stopPropagation();
                    onDeleteNote(note.id);
                  }}
                  color="red"
                  variant="subtle"
                  size="sm"
                >
                  <IconTrash size={16} />
                </ActionIcon>
              </Group>
            </Paper>
          ))
        )}
      </ScrollArea>
    </div>
  );
};

export default NoteList;
