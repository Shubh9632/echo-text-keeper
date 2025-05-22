
import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Header from '@/components/Header';
import VoiceRecorder from '@/components/VoiceRecorder';
import NotesList from '@/components/NotesList';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Note, getNotes, saveNotes, createNote, updateNote, deleteNote } from '@/utils/storage-utils';
import { useToast } from '@/components/ui/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const Index = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [currentTab, setCurrentTab] = useState<string>('notes');
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deleteNoteId, setDeleteNoteId] = useState<string | null>(null);
  const { toast } = useToast();

  // Load notes from localStorage on component mount
  useEffect(() => {
    const savedNotes = getNotes();
    setNotes(savedNotes);
  }, []);

  // Save notes to localStorage whenever they change
  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  const handleSaveNote = (title: string, content: string) => {
    if (editingNote) {
      // Update existing note
      const updatedNotes = updateNote(notes, editingNote.id, { title, content });
      setNotes(updatedNotes);
      setEditingNote(null);
      toast({
        title: "Note updated",
        description: "Your note has been updated successfully.",
      });
    } else {
      // Create new note
      const newNote = createNote(title, content);
      setNotes([newNote, ...notes]);
      setIsCreating(false);
      toast({
        title: "Note created",
        description: "Your new note has been created successfully.",
      });
    }
    setCurrentTab('notes');
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setCurrentTab('create');
  };

  const handleDeleteNote = (id: string) => {
    setDeleteNoteId(id);
  };

  const confirmDeleteNote = () => {
    if (deleteNoteId) {
      const updatedNotes = deleteNote(notes, deleteNoteId);
      setNotes(updatedNotes);
      setDeleteNoteId(null);
      toast({
        title: "Note deleted",
        description: "Your note has been deleted successfully.",
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingNote(null);
    setCurrentTab('notes');
  };

  const handleNewNote = () => {
    setIsCreating(true);
    setEditingNote(null);
    setCurrentTab('create');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
            <div className="flex justify-between items-center mb-4">
              <TabsList>
                <TabsTrigger value="notes">My Notes</TabsTrigger>
                <TabsTrigger value="create">
                  {editingNote ? 'Edit Note' : 'Create Note'}
                </TabsTrigger>
              </TabsList>
              
              <Button 
                onClick={handleNewNote}
                className="rounded-2xl bg-electric-blue hover:bg-electric-blue/90"
              >
                <Plus className="mr-2 h-4 w-4" />
                New Note
              </Button>
            </div>
            
            <TabsContent value="notes" className="note-container overflow-y-auto">
              <NotesList 
                notes={notes} 
                onEditNote={handleEditNote} 
                onDeleteNote={handleDeleteNote} 
              />
            </TabsContent>
            
            <TabsContent value="create">
              <VoiceRecorder 
                onSaveNote={handleSaveNote}
                isEditing={!!editingNote}
                initialTitle={editingNote?.title || ''}
                initialContent={editingNote?.content || ''}
                onCancel={editingNote ? handleCancelEdit : undefined}
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <footer className="bg-white py-4 border-t border-gray-200">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-gray-600">
            Voice-to-Text Notes App | Java-based Mini Project | 2025
          </p>
        </div>
      </footer>

      <AlertDialog open={!!deleteNoteId} onOpenChange={(open) => !open && setDeleteNoteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your note.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteNote}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
