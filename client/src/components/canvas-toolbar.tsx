import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Download, 
  BrainCircuit, 
  Save, 
  Loader2, 
  Share2,
  ZoomIn,
  ZoomOut
} from "lucide-react";
import { useState, useEffect } from "react";
import { useReactFlow } from "@xyflow/react";

interface CanvasToolbarProps {
  title: string;
  onTitleChange: (title: string) => void;
  onSave: () => void;
  onBrainstorm: () => void;
  isSaving: boolean;
  isGenerating: boolean;
}

export function CanvasToolbar({ 
  title, 
  onTitleChange, 
  onSave, 
  onBrainstorm,
  isSaving,
  isGenerating
}: CanvasToolbarProps) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const [localTitle, setLocalTitle] = useState(title);

  useEffect(() => {
    setLocalTitle(title);
  }, [title]);

  const handleBlur = () => {
    if (localTitle !== title) {
      onTitleChange(localTitle);
    }
  };

  return (
    <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
      <div className="flex items-center gap-3 pointer-events-auto bg-card/80 backdrop-blur-md p-2 rounded-xl border border-border/50 shadow-sm">
        <Input 
          value={localTitle} 
          onChange={(e) => setLocalTitle(e.target.value)}
          onBlur={handleBlur}
          className="h-9 w-64 bg-transparent border-transparent hover:border-border focus:border-primary font-display font-bold text-lg px-2 shadow-none" 
        />
        <div className="h-6 w-px bg-border mx-1" />
        <div className="text-xs text-muted-foreground px-2">
          {isSaving ? "Saving..." : "Saved"}
        </div>
      </div>

      <div className="flex items-center gap-2 pointer-events-auto">
        <div className="bg-card/80 backdrop-blur-md p-1.5 rounded-xl border border-border/50 shadow-sm flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => zoomOut()}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => fitView()}>
            <span className="text-xs font-bold">100%</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => zoomIn()}>
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>

        <Button 
          onClick={onBrainstorm}
          disabled={isGenerating}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all"
        >
          {isGenerating ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <BrainCircuit className="w-4 h-4 mr-2" />
          )}
          AI Brainstorm
        </Button>

        <Button variant="outline" size="icon" className="bg-card/80 backdrop-blur-md" onClick={onSave} disabled={isSaving}>
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}
