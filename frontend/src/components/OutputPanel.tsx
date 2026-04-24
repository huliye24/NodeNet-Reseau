'use client';

import { useShoreStore } from '@/store/store';
import { FileText, Code, Palette, TrendingUp, CheckCircle } from 'lucide-react';

export default function OutputPanel() {
  const { output, executionStatus, currentIdea, reset } = useShoreStore();

  if (!output && (!executionStatus || executionStatus.progress < 100)) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">输出结果</h3>
        <div className="text-center text-gray-500 py-8">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>执行完成后将显示输出结果</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">输出结果</h3>
        <button
          onClick={reset}
          className="text-sm text-shore-600 hover:text-shore-700"
        >
          开始新任务
        </button>
      </div>

      {currentIdea && (
        <div className="mb-6 p-4 bg-shore-50 rounded-lg">
          <p className="text-sm text-shore-600 font-medium mb-1">原始想法</p>
          <p className="text-gray-800">{currentIdea.idea}</p>
        </div>
      )}

      {output && (
        <div className="space-y-4">
          {Object.entries(output.product_structure || {}).map(([nodeId, data]: [string, any]) => (
            <div key={nodeId} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                {data.type === 'agent_dev' && <Code className="w-5 h-5 text-green-500" />}
                {data.type === 'agent_design' && <Palette className="w-5 h-5 text-pink-500" />}
                {data.type === 'agent_growth' && <TrendingUp className="w-5 h-5 text-orange-500" />}
                {data.type === 'task' && <FileText className="w-5 h-5 text-blue-500" />}
                
                <h4 className="font-semibold text-gray-800">{data.title}</h4>
                {data.status === 'done' && (
                  <CheckCircle className="w-4 h-4 text-green-500 ml-auto" />
                )}
              </div>
              
              <div className="bg-gray-50 rounded p-3 text-sm font-mono overflow-x-auto">
                <pre className="text-gray-700 whitespace-pre-wrap">
                  {JSON.stringify(data.result, null, 2)}
                </pre>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
