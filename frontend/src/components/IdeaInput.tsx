'use client';

import { useState } from 'react';
import { useShoreStore } from '@/store/store';
import { Send, Sparkles, Loader2 } from 'lucide-react';

export default function IdeaInput() {
  const [idea, setIdea] = useState('');
  const { submitIdea, isLoading, currentIdea, error } = useShoreStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;
    await submitIdea(idea);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-shore-100 rounded-lg">
          <Sparkles className="w-6 h-6 text-shore-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-800">输入你的创业想法</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="例如：我想做一个AI驱动的电商选品工具，帮助小商家找到爆款产品..."
          className="w-full h-32 p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-shore-500 focus:border-transparent resize-none text-gray-700 placeholder-gray-400"
          disabled={isLoading}
        />
        
        <button
          type="submit"
          disabled={isLoading || !idea.trim()}
          className="w-full py-3 px-6 bg-shore-600 hover:bg-shore-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>处理中...</span>
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              <span>开始拆解</span>
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
          {error}
        </div>
      )}

      {currentIdea && !error && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700 font-medium">✓ 想法已提交</p>
          <p className="text-sm text-green-600 mt-1">ID: {currentIdea.idea_id.slice(0, 8)}...</p>
        </div>
      )}
    </div>
  );
}
