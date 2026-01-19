import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api, buildUrl } from '@shared/routes';
import { queryClient } from '@/lib/queryClient';
import { apiRequest } from '@/lib/queryClient';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Trash2, CheckCircle2, Circle, FileText, ListTodo } from 'lucide-react';
import { format } from 'date-fns';
import type { MapNote, MapTask } from '@shared/schema';

interface EditorSidebarProps {
  mapId: number;
}

export function EditorSidebar({ mapId }: EditorSidebarProps) {
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newTaskContent, setNewTaskContent] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState<number | null>(null);

  // Queries
  const { data: notes } = useQuery<MapNote[]>({
    queryKey: ['/api/maps', mapId, 'notes'],
    queryFn: async () => {
      const res = await fetch(buildUrl(api.notes.list.path, { mapId }));
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    },
    initialData: []
  });

  const { data: tasks } = useQuery<MapTask[]>({
    queryKey: ['/api/maps', mapId, 'tasks'],
    queryFn: async () => {
      const res = await fetch(buildUrl(api.tasks.list.path, { mapId }));
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    },
    initialData: []
  });

  // Mutations
  const createNote = useMutation({
    mutationFn: async (title: string) => {
      const res = await apiRequest('POST', buildUrl(api.notes.create.path, { mapId }), { title, content: '' });
      return res.json();
    },
    onSuccess: (newNote) => {
      queryClient.invalidateQueries({ queryKey: ['/api/maps', mapId, 'notes'] });
      setNewNoteTitle('');
      setSelectedNoteId(newNote.id);
    }
  });

  const updateNote = useMutation({
    mutationFn: async ({ id, content }: { id: number, content: string }) => {
      const res = await apiRequest('PATCH', buildUrl(api.notes.update.path, { id }), { content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/maps', mapId, 'notes'] });
    }
  });

  const deleteNote = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', buildUrl(api.notes.delete.path, { id }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/maps', mapId, 'notes'] });
      if (selectedNoteId) setSelectedNoteId(null);
    }
  });

  const createTask = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest('POST', buildUrl(api.tasks.create.path, { mapId }), { content, completed: false });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/maps', mapId, 'tasks'] });
      setNewTaskContent('');
    }
  });

  const toggleTask = useMutation({
    mutationFn: async ({ id, completed }: { id: number, completed: boolean }) => {
      const res = await apiRequest('PATCH', buildUrl(api.tasks.update.path, { id }), { completed });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/maps', mapId, 'tasks'] });
    }
  });

  const deleteTask = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', buildUrl(api.tasks.delete.path, { id }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/maps', mapId, 'tasks'] });
    }
  });

  const selectedNote = notes.find(n => n.id === selectedNoteId);

  return (
    <Card className="w-80 h-full border-l rounded-none flex flex-col bg-sidebar">
      <Tabs defaultValue="notes" className="flex-1 flex flex-col h-full">
        <div className="p-4 border-b">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="notes" className="gap-2">
              <FileText className="w-4 h-4" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="tasks" className="gap-2">
              <ListTodo className="w-4 h-4" />
              Tasks
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="notes" className="flex-1 flex flex-col mt-0 h-full overflow-hidden">
          {selectedNote ? (
            <div className="flex-1 flex flex-col p-4 gap-4 h-full overflow-hidden">
              <div className="flex items-center justify-between">
                <Button variant="ghost" size="sm" onClick={() => setSelectedNoteId(null)}>
                  ← Back
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-destructive"
                  onClick={() => deleteNote.mutate(selectedNote.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="font-bold text-lg">{selectedNote.title}</div>
              <Textarea 
                className="flex-1 resize-none bg-background/50" 
                placeholder="Start writing..."
                value={selectedNote.content}
                onChange={(e) => updateNote.mutate({ id: selectedNote.id, content: e.target.value })}
              />
              <div className="text-xs text-muted-foreground">
                Last updated: {format(new Date(selectedNote.updatedAt || new Date()), 'MMM d, h:mm a')}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col p-4 gap-4 h-full overflow-hidden">
              <div className="flex gap-2">
                <Input 
                  placeholder="New note title..." 
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && newNoteTitle && createNote.mutate(newNoteTitle)}
                />
                <Button 
                  size="icon" 
                  onClick={() => newNoteTitle && createNote.mutate(newNoteTitle)}
                  disabled={!newNoteTitle || createNote.isPending}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <ScrollArea className="flex-1">
                <div className="flex flex-col gap-2">
                  {notes.map((note) => (
                    <Button
                      key={note.id}
                      variant="ghost"
                      className="justify-start h-auto py-3 px-4 flex flex-col items-start gap-1 text-left"
                      onClick={() => setSelectedNoteId(note.id)}
                    >
                      <div className="font-semibold line-clamp-1">{note.title}</div>
                      <div className="text-xs text-muted-foreground line-clamp-2">
                        {note.content || 'Empty note'}
                      </div>
                    </Button>
                  ))}
                  {notes.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No notes yet
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}
        </TabsContent>

        <TabsContent value="tasks" className="flex-1 flex flex-col mt-0 h-full overflow-hidden">
          <div className="flex-1 flex flex-col p-4 gap-4 h-full overflow-hidden">
            <div className="flex gap-2">
              <Input 
                placeholder="Add a task..." 
                value={newTaskContent}
                onChange={(e) => setNewTaskContent(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && newTaskContent && createTask.mutate(newTaskContent)}
              />
              <Button 
                size="icon" 
                onClick={() => newTaskContent && createTask.mutate(newTaskContent)}
                disabled={!newTaskContent || createTask.isPending}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <ScrollArea className="flex-1">
              <div className="flex flex-col gap-2">
                {tasks.map((task) => (
                  <div 
                    key={task.id} 
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 group"
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => toggleTask.mutate({ id: task.id, completed: !task.completed })}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </Button>
                    <span className={`flex-1 text-sm ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                      {task.content}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => deleteTask.mutate(task.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {tasks.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No tasks yet
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
