'use client';

import { useShoreStore } from '@/store/store';
import { Play, Pause, RefreshCw, CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react';
import { NodeStatus } from '@/services/api';

const statusConfig = {
  pending: {
    icon: Clock,
    color: 'text-gray-500',
    bg: 'bg-gray-100',
    label: '等待中'
  },
  running: {
    icon: Loader2,
    color: 'text-blue-500',
    bg: 'bg-blue-100',
    label: '执行中'
  },
  done: {
    icon: CheckCircle,
    color: 'text-green-500',
    bg: 'bg-green-100',
    label: '已完成'
  },
  failed: {
    icon: XCircle,
    color: 'text-red-500',
    bg: 'bg-red-100',
    label: '失败'
  }
};

export default function ExecutionControls() {
  const { 
    currentGraph, 
    executionStatus, 
    isExecuting,
    createGraph,
    executeGraph,
    executeNode 
  } = useShoreStore();

  if (!currentGraph) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">执行控制</h3>
        <p className="text-gray-500 text-sm">请先提交创业想法并创建任务图</p>
      </div>
    );
  }

  const handleCreateGraph = async () => {
    if (!currentGraph.nodes.length) {
      await createGraph();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">执行控制</h3>
      
      {/* 进度条 */}
      {executionStatus && (
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>执行进度</span>
            <span>{executionStatus.progress.toFixed(0)}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-shore-600 transition-all duration-300"
              style={{ width: `${executionStatus.progress}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>待执行: {executionStatus.pending_nodes}</span>
            <span>执行中: {executionStatus.running_nodes}</span>
            <span>完成: {executionStatus.done_nodes}</span>
            {executionStatus.failed_nodes > 0 && (
              <span className="text-red-500">失败: {executionStatus.failed_nodes}</span>
            )}
          </div>
        </div>
      )}

      {/* 控制按钮 */}
      <div className="flex gap-3">
        {!currentGraph.nodes.length && (
          <button
            onClick={createGraph}
            disabled={isExecuting}
            className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>构建任务图</span>
          </button>
        )}
        
        {currentGraph.nodes.length > 0 && !executionStatus?.running_nodes && (
          <button
            onClick={executeGraph}
            disabled={isExecuting}
            className="flex-1 py-2 px-4 bg-shore-600 hover:bg-shore-700 disabled:bg-gray-300 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>执行全部</span>
          </button>
        )}

        {isExecuting && (
          <button
            disabled
            className="flex-1 py-2 px-4 bg-gray-400 text-white font-medium rounded-lg flex items-center justify-center gap-2"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>执行中...</span>
          </button>
        )}
      </div>

      {/* 节点状态列表 */}
      {executionStatus && (
        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-700 mb-3">节点状态</h4>
          <div className="space-y-2">
            {currentGraph.nodes.map((node) => {
              const config = statusConfig[node.status as keyof typeof statusConfig] || statusConfig.pending;
              const Icon = config.icon;
              
              return (
                <div 
                  key={node.id}
                  className={`flex items-center justify-between p-3 rounded-lg ${config.bg}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${config.color} ${node.status === 'running' ? 'animate-spin' : ''}`} />
                    <div>
                      <p className="font-medium text-gray-800">{node.title}</p>
                      <p className="text-xs text-gray-500">{node.type}</p>
                    </div>
                  </div>
                  <span className={`text-sm ${config.color}`}>{config.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
