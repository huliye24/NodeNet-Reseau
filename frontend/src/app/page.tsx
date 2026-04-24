'use client';

import { useEffect } from 'react';
import IdeaInput from '@/components/IdeaInput';
import TaskGraph from '@/components/TaskGraph';
import ExecutionControls from '@/components/ExecutionControls';
import OutputPanel from '@/components/OutputPanel';
import { useShoreStore } from '@/store/store';
import { Waves, Zap, Github } from 'lucide-react';

export default function Home() {
  const { error, setError } = useShoreStore();

  return (
    <div className="min-h-screen bg-gradient-to-br from-shore-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-shore-600 rounded-lg">
                <Waves className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Shore</h1>
                <p className="text-xs text-gray-500">AI Startup Collaboration OS</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-gray-600"
              >
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            将创业想法转化为
            <span className="text-shore-600">可执行的任务网络</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Shore 是一个由 AI 驱动的创业执行操作系统，自动拆解想法、生成任务图、协调 AI Agent 完成执行
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center justify-between">
              <p className="text-red-600">{error}</p>
              <button 
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Workflow Steps */}
        <div className="mb-8 flex items-center justify-center gap-2">
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
            <Zap className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium">输入想法</span>
          </div>
          <span className="text-gray-400">→</span>
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
            <Zap className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium">AI 拆解</span>
          </div>
          <span className="text-gray-400">→</span>
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
            <Zap className="w-4 h-4 text-purple-500" />
            <span className="text-sm font-medium">生成任务图</span>
          </div>
          <span className="text-gray-400">→</span>
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
            <Zap className="w-4 h-4 text-green-500" />
            <span className="text-sm font-medium">执行输出</span>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Input and Controls */}
          <div className="space-y-6">
            <IdeaInput />
            <ExecutionControls />
          </div>

          {/* Center/Right - Graph and Output */}
          <div className="lg:col-span-2 space-y-6">
            <TaskGraph />
            <OutputPanel />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>Shore - AI Startup Collaboration OS © 2026</p>
          <p className="mt-1">将创业想法转化为可执行的任务网络</p>
        </div>
      </footer>
    </div>
  );
}
