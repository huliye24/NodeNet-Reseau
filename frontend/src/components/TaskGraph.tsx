'use client';

import { useCallback, useMemo } from 'react';
import { 
  ReactFlow, 
  MiniMap, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState,
  Node,
  Edge,
  Handle,
  Position
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useShoreStore } from '@/store/store';
import { cn } from '@/lib/utils';

const nodeColors = {
  idea_input: '#8b5cf6',
  task: '#3b82f6',
  agent_pm: '#f59e0b',
  agent_dev: '#10b981',
  agent_design: '#ec4899',
  agent_growth: '#f97316',
  output: '#6366f1',
};

const statusColors = {
  pending: 'opacity-50',
  running: 'ring-2 ring-yellow-400 animate-pulse',
  done: '',
  failed: 'ring-2 ring-red-500',
};

function TaskNode({ data }: { data: any }) {
  return (
    <div className={cn(
      'px-4 py-3 rounded-lg shadow-lg min-w-[150px] transition-all',
      statusColors[data.status] || ''
    )}>
      <Handle type="target" position={Position.Top} className="!bg-gray-400" />
      
      <div 
        className="w-3 h-3 rounded-full mb-2"
        style={{ backgroundColor: nodeColors[data.type] || '#6b7280' }}
      />
      
      <p className="font-semibold text-gray-800 text-sm">{data.label}</p>
      <p className="text-xs text-gray-500 mt-1">{data.type}</p>
      
      <Handle type="source" position={Position.Bottom} className="!bg-gray-400" />
    </div>
  );
}

const nodeTypes = {
  taskNode: TaskNode,
};

export default function TaskGraph() {
  const { currentGraph, executionStatus, executeNode, isExecuting } = useShoreStore();
  
  const { initialNodes, initialEdges } = useMemo(() => {
    if (!currentGraph) {
      return { initialNodes: [], initialEdges: [] };
    }

    const nodes: Node[] = currentGraph.nodes.map((node, index) => ({
      id: node.id,
      type: 'taskNode',
      position: { x: (index % 3) * 250, y: Math.floor(index / 3) * 120 },
      data: {
        label: node.title,
        type: node.type,
        status: node.status,
      },
    }));

    const edges: Edge[] = [];
    currentGraph.nodes.forEach((node) => {
      node.dependencies.forEach((depId) => {
        edges.push({
          id: `${depId}-${node.id}`,
          source: depId,
          target: node.id,
          animated: executionStatus?.current_node_id === node.id,
          style: { strokeWidth: 2 },
        });
      });
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [currentGraph, executionStatus]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    if (!isExecuting && node.data.status === 'pending') {
      executeNode(node.id);
    }
  }, [executeNode, isExecuting]);

  if (!currentGraph) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 h-[500px] flex items-center justify-center">
        <div className="text-center text-gray-500">
          <p className="text-lg mb-2">暂无任务图</p>
          <p className="text-sm">提交创业想法后将自动生成任务图</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800">
          任务网络图 
          <span className="ml-2 text-sm font-normal text-gray-500">
            ({currentGraph.nodes.length} 个节点)
          </span>
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          点击节点可单独执行，点击边可查看依赖关系
        </p>
      </div>
      
      <div className="h-[450px]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          attributionPosition="bottom-left"
        >
          <Controls />
          <MiniMap 
            nodeColor={(node) => nodeColors[node.data?.type] || '#6b7280'}
            maskColor="rgb(243, 244, 246, 0.8)"
          />
          <Background />
        </ReactFlow>
      </div>
      
      {/* 图例 */}
      <div className="p-4 border-t border-gray-100 flex flex-wrap gap-4">
        {Object.entries(nodeColors).map(([type, color]) => (
          <div key={type} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-xs text-gray-600">{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
