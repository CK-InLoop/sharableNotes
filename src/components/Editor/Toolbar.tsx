import { Button, Group, Select } from '@mantine/core';
import { IconBold, IconItalic, IconUnderline, IconAlignLeft, IconAlignCenter, IconAlignRight, IconLink, IconPhoto, IconLock } from '@tabler/icons-react';
import { Editor } from '@tiptap/react';
import { EditorToolbarProps } from '../../types';

const fontSizes = [
  { value: '12', label: 'Small' },
  { value: '16', label: 'Normal' },
  { value: '20', label: 'Large' },
  { value: '24', label: 'Huge' },
];

const Toolbar = ({ editor, onSave, onNewNote, onToggleEncryption, isEncrypted }: EditorToolbarProps) => {
  if (!editor) {
    return null;
  }

  return (
    <Group spacing="xs" mb="md" p="sm" style={{ borderBottom: '1px solid #e9ecef' }}>
      <Button variant="subtle" size="xs" onClick={onNewNote}>
        New Note
      </Button>
      
      <Button variant="subtle" size="xs" onClick={onSave}>
        Save
      </Button>
      
      <Button
        variant="subtle"
        size="xs"
        leftIcon={<IconLock size={16} />}
        color={isEncrypted ? 'red' : 'blue'}
        onClick={onToggleEncryption}
      >
        {isEncrypted ? 'Encrypted' : 'Encrypt'}
      </Button>
      
      <Button
        variant={editor.isActive('bold') ? 'filled' : 'subtle'}
        size="xs"
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <IconBold size={16} />
      </Button>
      
      <Button
        variant={editor.isActive('italic') ? 'filled' : 'subtle'}
        size="xs"
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <IconItalic size={16} />
      </Button>
      
      <Button
        variant={editor.isActive('underline') ? 'filled' : 'subtle'}
        size="xs"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <IconUnderline size={16} />
      </Button>
      
      <Button
        variant={editor.isActive({ textAlign: 'left' }) ? 'filled' : 'subtle'}
        size="xs"
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
      >
        <IconAlignLeft size={16} />
      </Button>
      
      <Button
        variant={editor.isActive({ textAlign: 'center' }) ? 'filled' : 'subtle'}
        size="xs"
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
      >
        <IconAlignCenter size={16} />
      </Button>
      
      <Button
        variant={editor.isActive({ textAlign: 'right' }) ? 'filled' : 'subtle'}
        size="xs"
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
      >
        <IconAlignRight size={16} />
      </Button>
      
      <Select
        size="xs"
        placeholder="Font size"
        data={fontSizes}
        style={{ width: 100 }}
        onChange={(value) => {
          if (value) {
            editor.chain().focus().setFontSize(value).run();
          }
        }}
      />
    </Group>
  );
};

export default Toolbar;
