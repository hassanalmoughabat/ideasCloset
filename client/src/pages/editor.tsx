import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'wouter';
import { 
  ReactFlow, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState, 
  addEdge,
  Connection,
  Edge,
  MarkerType,
  ReactFlowProvider,
  Node,
  XYPosition
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useMap, useUpdateMap, useSyncMap, useGenerateIdeas } from '@/hooks/use-maps';
import { LayoutShell } from '@/components/layout-shell';
import { CanvasToolbar } from '@/components/canvas-toolbar';
import { EditorSidebar } from '@/components/editor/sidebar';
import MindMapNode from '@/components/mind-map-node';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import dagre from 'dagre';

const nodeTypes = {
  mindMapNode: MindMapNode,
};

const defaultEdgeOptions = {
  type: 'smoothstep',
  markerEnd: {
    type: MarkerType.ArrowClosed,
  },
  animated: true,
  style: { strokeWidth: 2 }
};

// Helper for auto-layout
const getLayoutedElements = (nodes: Node<any>[], edges: Edge[]) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  const nodeWidth = 180;
  const nodeHeight = 80;

  dagreGraph.setGraph({ rankdir: 'TB' });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

function Editor() {
  const { id } = useParams<{ id: string }>();
  const mapId = parseInt(id || "0");
  const { data: mapData, isLoading } = useMap(mapId);
  const updateMap = useUpdateMap();
  const syncMap = useSyncMap();
  const generateIdeas = useGenerateIdeas();
  const { toast } = useToast();

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<any>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const onLabelChange = useCallback((nodeId: string, newLabel: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, label: newLabel } };
        }
        return node;
      })
    );
    // If it's the root node, also update the map title
    if (nodeId === 'root') {
      updateMap.mutate({ id: mapId, title: newLabel });
    }
  }, [setNodes, mapId, updateMap]);

  // Initialize canvas from DB data
  useEffect(() => {
    if (mapData) {
      if (mapData.nodes && mapData.nodes.length > 0) {
        setNodes(mapData.nodes.map(n => ({
          id: n.id,
          type: n.type,
          position: n.position,
          data: { ...n.data, onLabelChange },
        } as Node<any>)));
        setEdges(mapData.edges.map(e => ({
          id: e.id,
          source: e.source,
          target: e.target,
          type: e.type,
          animated: e.animated,
          label: e.label,
        } as Edge)));
      } else {
        // Default initial node
        setNodes([{
          id: 'root',
          type: 'mindMapNode',
          data: { label: mapData.title, onLabelChange },
          position: { x: 0, y: 0 },
        } as Node<any>]);
      }
    }
  }, [mapData, setNodes, setEdges, onLabelChange]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const handleTitleChange = (newTitle: string) => {
    updateMap.mutate({ id: mapId, title: newTitle });
    // Also update root node if it matches old title
    setNodes(nds => nds.map(node => {
      if (node.id === 'root') {
        return { ...node, data: { ...node.data, label: newTitle } };
      }
      return node;
    }));
  };

  const handleSave = () => {
    syncMap.mutate({
      id: mapId,
      nodes: nodes.map(n => ({
        id: n.id,
        mapId,
        type: n.type || 'mindMapNode',
        position: n.position,
        data: { label: (n.data as any).label }, // Only sync data we want to persist
      })),
      edges: edges.map(e => ({
        id: e.id,
        mapId,
        source: e.source,
        target: e.target,
        type: e.type || 'smoothstep',
        animated: e.animated || false,
      })),
    });
  };

  const handleBrainstorm = async () => {
    if (!selectedNodeId) {
      toast({ 
        title: "Select a node first", 
        description: "Click on a node to generate ideas related to it.",
        variant: "default" 
      });
      return;
    }

    const selectedNode = nodes.find(n => n.id === selectedNodeId);
    if (!selectedNode) return;

    try {
      const result = await generateIdeas.mutateAsync({
        topic: (selectedNode.data as any).label as string,
        nodeId: selectedNodeId,
        context: "Generate 5 short, related sub-topics."
      });

      if (result.ideas && result.ideas.length > 0) {
        const newNodes: Node<any>[] = [];
        const newEdges: Edge[] = [];
        const centerX = selectedNode.position.x;
        const centerY = selectedNode.position.y + 150; // Place below
        const spread = 200;

        result.ideas.forEach((idea, index) => {
          const newNodeId = `node-${Date.now()}-${index}`;
          // Calculate spread position
          const xOffset = (index - (result.ideas.length - 1) / 2) * spread;
          
          newNodes.push({
            id: newNodeId,
            type: 'mindMapNode',
            data: { label: idea, isAiGenerated: true, onLabelChange },
            position: { 
              x: centerX + xOffset, 
              y: centerY + (Math.random() * 50) 
            },
          } as Node<any>);

          newEdges.push({
            id: `edge-${selectedNodeId}-${newNodeId}`,
            source: selectedNodeId,
            target: newNodeId,
            type: 'smoothstep',
            animated: true,
          } as Edge);
        });

        setNodes((nds) => [...nds, ...newNodes]);
        setEdges((eds) => [...eds, ...newEdges]);
        
        toast({ title: "Ideas generated!", description: `Added ${result.ideas.length} new nodes.` });
      }
    } catch (error) {
      // handled by mutation error
    }
  };

  if (isLoading) {
    return (
      <LayoutShell>
        <div className="flex items-center justify-center h-full w-full bg-muted/20">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </LayoutShell>
    );
  }

  if (!mapData) {
    return (
      <LayoutShell>
        <div className="flex flex-col items-center justify-center h-full w-full">
          <h2 className="text-xl font-bold">Map not found</h2>
        </div>
      </LayoutShell>
    );
  }

  return (
    <LayoutShell>
      <div className="h-full w-full bg-background relative flex">
        <div className="flex-1 relative">
          <CanvasToolbar 
            title={mapData.title} 
            onTitleChange={handleTitleChange}
            onSave={handleSave}
            onBrainstorm={handleBrainstorm}
            isSaving={syncMap.isPending || updateMap.isPending}
            isGenerating={generateIdeas.isPending}
          />
          
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            defaultEdgeOptions={defaultEdgeOptions}
            fitView
            className="bg-muted/5 transition-colors duration-500"
          >
            <Background color="#94a3b8" gap={20} size={1} />
            <Controls className="!bg-card !border-border !shadow-md !m-4" />
          </ReactFlow>
        </div>
        
        <EditorSidebar mapId={mapId} />
      </div>
    </LayoutShell>
  );
}

// Wrap with provider to access useReactFlow hook in toolbar
export default function EditorWrapper() {
  return (
    <ReactFlowProvider>
      <Editor />
    </ReactFlowProvider>
  );
}
