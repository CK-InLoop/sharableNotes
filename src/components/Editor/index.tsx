import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { Color } from '@tiptap/extension-color';
import TextStyle from '@tiptap/extension-text-style';
import { useEffect, useRef, useState } from 'react';
import { Note } from '../../../types';
import Toolbar from './Toolbar';
import { showNotification } from '@mantine/notifications';
import { useModals } from '@mantine/modals';
import { TextInput, Modal } from '@mantine/core';
import { encryptNote as encryptNoteUtil, verifyPassword } from '../../utils/encryption';

interface EditorProps {
  activeNote: Note | null;
  onSave: (note: Partial<Note>) => void;
  onNewNote: () => void;
  onToggleEncryption: (noteId: string, password?: string) => Promise<boolean>;
}

const EditorComponent = ({ activeNote, onSave, onNewNote, onToggleEncryption }: EditorProps) => {
  const [title, setTitle] = useState('');
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const modals = useModals();

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right'],
        defaultAlignment: 'left',
      }),
      Underline,
      TextStyle,
      Color,
    ],
    content: '',
    onUpdate: ({ editor }) => {
      // Auto-save could be implemented here
    },
  });

  // Update editor content when activeNote changes
  useEffect(() => {
    if (activeNote) {
      setTitle(activeNote.title);
      setIsEncrypted(activeNote.isEncrypted || false);
      setIsLocked(activeNote.isEncrypted || false);
      
      if (activeNote.isEncrypted && activeNote.content) {
        // Show password prompt for encrypted notes
        const promptPassword = () => {
          let password = '';
          modals.openConfirmModal({
            title: 'Enter Password',
            children: (
              <TextInput
                type="password"
                placeholder="Enter password to unlock note"
                onChange={(e) => (password = e.target.value)}
              />
            ),
            onConfirm: () => {
              try {
                const decryptedContent = verifyPassword(password, activeNote.passwordHash || '');
                if (decryptedContent) {
                  editor?.commands.setContent(decryptedContent);
                  setIsLocked(false);
                } else {
                  showNotification({
                    title: 'Error',
                    message: 'Incorrect password',
                    color: 'red',
                  });
                  promptPassword(); // Retry
                }
              } catch (error) {
                showNotification({
                  title: 'Error',
                  message: 'Failed to decrypt note',
                  color: 'red',
                });
              }
            },
          });
        };
        
        promptPassword();
      } else {
        editor?.commands.setContent(activeNote.content || '');
        setIsLocked(false);
      }
    } else {
      setTitle('');
      editor?.commands.clearContent();
      setIsEncrypted(false);
      setIsLocked(false);
    }
  }, [activeNote?.id]);

  const handleSave = () => {
    if (!activeNote) return;
    
    const content = editor?.getHTML() || '';
    onSave({
      id: activeNote.id,
      title,
      content,
      isEncrypted,
    });
    
    showNotification({
      title: 'Success',
      message: 'Note saved successfully',
      color: 'green',
    });
  };

  const handleToggleEncryption = async () => {
    if (!activeNote) return;
    
    if (isEncrypted) {
      // Decrypt note
      const success = await onToggleEncryption(activeNote.id);
      if (success) {
        setIsEncrypted(false);
        setIsLocked(false);
      }
    } else {
      // Encrypt note
      let password = '';
      modals.openConfirmModal({
        title: 'Set Password',
        children: (
          <TextInput
            type="password"
            placeholder="Enter password to encrypt note"
            onChange={(e) => (password = e.target.value)}
          />
        ),
        onConfirm: async () => {
          if (!password) {
            showNotification({
              title: 'Error',
              message: 'Password cannot be empty',
              color: 'red',
            });
            return;
          }
          
          const success = await onToggleEncryption(activeNote.id, password);
          if (success) {
            setIsEncrypted(true);
            setIsLocked(true);
            showNotification({
              title: 'Success',
              message: 'Note encrypted successfully',
              color: 'green',
            });
          }
        },
      });
    }
  };

  if (!activeNote) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100%',
        color: '#666',
        fontSize: '1.2rem'
      }}>
        Select a note or create a new one to get started
      </div>
    );
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar
        editor={editor}
        onSave={handleSave}
        onNewNote={onNewNote}
        onToggleEncryption={handleToggleEncryption}
        isEncrypted={isEncrypted}
      />
      
      <div style={{ padding: '0 1rem' }}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title"
          style={{
            width: '100%',
            padding: '1rem 0',
            fontSize: '1.5rem',
            border: 'none',
            outline: 'none',
            background: 'transparent',
            marginBottom: '1rem',
            fontWeight: 'bold',
          }}
        />
      </div>
      
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0 1rem 2rem',
          opacity: isLocked ? 0.5 : 1,
          pointerEvents: isLocked ? 'none' : 'auto',
        }}
      >
        <EditorContent 
          editor={editor} 
          style={{ height: '100%', minHeight: '300px' }}
        />
      </div>
    </div>
  );
};

export default EditorComponent;
