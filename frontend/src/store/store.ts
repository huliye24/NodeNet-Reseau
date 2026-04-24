import { create } from 'zustand';
import { shoreApi, TaskGraph, ExecutionStatus, Idea } from '@/services/api';

interface ShoreState {
  // Current idea
  currentIdea: Idea | null;
  
  // Task graph
  currentGraph: TaskGraph | null;
  
  // Execution status
  executionStatus: ExecutionStatus | null;
  
  // Output
  output: any | null;
  
  // Loading states
  isLoading: boolean;
  isExecuting: boolean;
  
  // Error
  error: string | null;
  
  // Actions
  submitIdea: (idea: string) => Promise<void>;
  createGraph: () => Promise<void>;
  executeGraph: () => Promise<void>;
  executeNode: (nodeId: string) => Promise<void>;
  refreshStatus: () => Promise<void>;
  reset: () => void;
  setError: (error: string | null) => void;
}

export const useShoreStore = create<ShoreState>((set, get) => ({
  currentIdea: null,
  currentGraph: null,
  executionStatus: null,
  output: null,
  isLoading: false,
  isExecuting: false,
  error: null,

  submitIdea: async (idea: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await shoreApi.submitIdea(idea);
      set({ currentIdea: result, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createGraph: async () => {
    const { currentIdea } = get();
    if (!currentIdea) {
      set({ error: 'No idea submitted' });
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      const graph = await shoreApi.createGraph(currentIdea.idea_id);
      set({ currentGraph: graph, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  executeGraph: async () => {
    const { currentGraph } = get();
    if (!currentGraph) {
      set({ error: 'No graph created' });
      return;
    }
    
    set({ isExecuting: true, error: null });
    try {
      await shoreApi.executeGraph(currentGraph.graph_id);
      
      // Poll for status
      const pollStatus = async () => {
        const status = await shoreApi.getStatus(currentGraph.graph_id);
        set({ executionStatus: status });
        
        if (status.progress < 100) {
          setTimeout(pollStatus, 1000);
        } else {
          set({ isExecuting: false });
          // Fetch output
          const output = await shoreApi.getOutput(currentGraph.graph_id);
          set({ output });
        }
      };
      
      pollStatus();
    } catch (error: any) {
      set({ error: error.message, isExecuting: false });
    }
  },

  executeNode: async (nodeId: string) => {
    const { currentGraph } = get();
    if (!currentGraph) {
      set({ error: 'No graph created' });
      return;
    }
    
    set({ isExecuting: true, error: null });
    try {
      await shoreApi.executeNode(currentGraph.graph_id, nodeId);
      // Refresh status
      await get().refreshStatus();
    } catch (error: any) {
      set({ error: error.message, isExecuting: false });
    }
  },

  refreshStatus: async () => {
    const { currentGraph } = get();
    if (!currentGraph) return;
    
    try {
      const status = await shoreApi.getStatus(currentGraph.graph_id);
      set({ executionStatus: status });
    } catch (error: any) {
      console.error('Failed to refresh status:', error);
    }
  },

  reset: () => {
    set({
      currentIdea: null,
      currentGraph: null,
      executionStatus: null,
      output: null,
      isLoading: false,
      isExecuting: false,
      error: null,
    });
  },

  setError: (error: string | null) => {
    set({ error });
  },
}));
