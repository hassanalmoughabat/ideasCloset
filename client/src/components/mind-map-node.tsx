import { memo, useState, useEffect, useRef } from 'react';
import { Handle, Position, NodeProps, NodeResizer } from '@xyflow/react';
import { Sparkles } from 'lucide-react';

const MindMapNode = ({ data, selected, id }: NodeProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label as string);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setLabel(data.label as string);
  }, [data.label]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (label !== data.label && data.onLabelChange) {
      data.onLabelChange(id, label);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      inputRef.current?.blur();
    }
    if (e.key === 'Escape') {
      setLabel(data.label as string);
      setIsEditing(false);
    }
  };

  return (
    <>
      <NodeResizer 
        color="#3b82f6" 
        isVisible={selected} 
        minWidth={150} 
        minHeight={60} 
        handleStyle={{ width: 8, height: 8, borderRadius: 2 }}
      />
      <div 
        className={`
          px-4 py-3 rounded-xl bg-card border-2 shadow-lg w-full h-full
          transition-all duration-300 group overflow-hidden
          ${selected ? 'border-primary ring-4 ring-primary/10 shadow-xl scale-105' : 'border-border hover:border-primary/50'}
        `}
        onDoubleClick={handleDoubleClick}
      >
        <Handle type="target" position={Position.Top} className="!bg-muted-foreground !w-2 !h-2" />
        
        <div className="flex items-start gap-2 h-full">
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 select-none">
              {data.label ? '' : 'Empty Node'}
            </div>
            
            {isEditing ? (
              <textarea
                ref={inputRef}
                className="w-full h-full bg-transparent border-none outline-none resize-none font-semibold text-foreground text-sm leading-tight p-0 overflow-hidden"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
              />
            ) : (
              <div className="font-semibold text-foreground text-sm leading-tight break-words flex-1 overflow-hidden select-none">
                {data.label || "New Idea"}
              </div>
            )}
          </div>
          
          {/* Visual indicator for AI-generated nodes */}
          {data.isAiGenerated && (
            <div className="absolute -top-2 -right-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full p-1 shadow-md">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
          )}
        </div>

        <Handle type="source" position={Position.Bottom} className="!bg-primary !w-3 !h-3" />
      </div>
    </>
  );
};

export default memo(MindMapNode);
