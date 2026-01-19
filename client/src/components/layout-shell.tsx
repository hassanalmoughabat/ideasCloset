import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMaps, useCreateMap, useDeleteMap } from "@/hooks/use-maps";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Plus, 
  Map as MapIcon, 
  LogOut, 
  Loader2, 
  MoreVertical, 
  Trash2, 
  Layout, 
  Settings 
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";

interface LayoutShellProps {
  children: ReactNode;
}

export function LayoutShell({ children }: LayoutShellProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { data: maps, isLoading } = useMaps();
  const createMap = useCreateMap();
  const deleteMap = useDeleteMap();

  const handleCreateMap = () => {
    createMap.mutate({ 
      title: "New Mind Map",
      userId: user?.id || "" 
    });
  };

  const handleDeleteMap = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this map?")) {
      deleteMap.mutate(id);
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col shadow-sm z-10">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2 px-2 mb-6">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Layout className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">MindCanvas</span>
          </div>

          <Button 
            onClick={handleCreateMap} 
            disabled={createMap.isPending}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25"
          >
            {createMap.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Plus className="w-4 h-4 mr-2" />
            )}
            New Map
          </Button>
        </div>

        <ScrollArea className="flex-1 custom-scrollbar">
          <div className="p-3 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Your Maps
            </div>
            
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
              </div>
            ) : maps?.length === 0 ? (
              <div className="px-3 py-4 text-sm text-muted-foreground text-center italic">
                No maps yet. Create one!
              </div>
            ) : (
              maps?.map((map) => (
                <Link key={map.id} href={`/maps/${map.id}`} className={`
                  group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${location === `/maps/${map.id}` 
                    ? 'bg-accent text-accent-foreground shadow-sm ring-1 ring-border' 
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'}
                `}>
                  <div className="flex items-center gap-3 overflow-hidden">
                    <MapIcon className="w-4 h-4 shrink-0 opacity-70" />
                    <span className="truncate">{map.title}</span>
                  </div>
                  
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <MoreVertical className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          className="text-destructive focus:text-destructive cursor-pointer"
                          onClick={(e) => handleDeleteMap(e, map.id)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </Link>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border mt-auto">
          <div className="flex items-center gap-3 px-2">
            <Avatar className="h-9 w-9 border border-border">
              <AvatarImage src={user?.profileImageUrl || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                {user?.firstName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.firstName || "User"}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => logout()} title="Logout">
              <LogOut className="w-4 h-4 text-muted-foreground hover:text-foreground" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col h-full overflow-hidden">
        {children}
      </main>
    </div>
  );
}
