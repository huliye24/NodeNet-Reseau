import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Idea {
  idea_id: string;
  idea: string;
  status: string;
}

export interface Task {
  title: string;
  description?: string;
  type: string;
  estimated_time?: number;
  priority?: string;
}

export interface TaskNode {
  id: string;
  type: string;
  title: string;
  description?: string;
  status: string;
  dependencies: string[];
}

export interface TaskGraph {
  graph_id: string;
  idea_id: string;
  nodes: TaskNode[];
}

export interface ExecutionStatus {
  graph_id: string;
  total_nodes: number;
  pending_nodes: number;
  running_nodes: number;
  done_nodes: number;
  failed_nodes: number;
  current_node_id?: string;
  progress: number;
}

// API Functions
export const shoreApi = {
  // Submit idea
  submitIdea: async (idea: string): Promise<Idea> => {
    const response = await api.post('/api/idea', { idea });
    return response.data;
  },

  // Decompose idea into tasks
  decomposeIdea: async (ideaId: string): Promise<{ idea_id: string; tasks: Task[] }> => {
    const response = await api.post(`/api/decompose?idea_id=${ideaId}`);
    return response.data;
  },

  // Create task graph
  createGraph: async (ideaId: string): Promise<TaskGraph> => {
    const response = await api.post('/api/graph', null, { params: { idea_id: ideaId } });
    return response.data;
  },

  // Execute graph
  executeGraph: async (graphId: string): Promise<{ graph_id: string; status: string }> => {
    const response = await api.post('/api/execute', { graph_id: graphId });
    return response.data;
  },

  // Execute single node
  executeNode: async (graphId: string, nodeId: string): Promise<any> => {
    const response = await api.post('/api/execute/node', null, {
      params: { graph_id: graphId, node_id: nodeId }
    });
    return response.data;
  },

  // Get execution status
  getStatus: async (graphId: string): Promise<ExecutionStatus> => {
    const response = await api.get(`/api/status/${graphId}`);
    return response.data;
  },

  // Get graph
  getGraph: async (graphId: string): Promise<TaskGraph> => {
    const response = await api.get(`/api/graph/${graphId}`);
    return response.data;
  },

  // Get output
  getOutput: async (graphId: string): Promise<any> => {
    const response = await api.get(`/api/output/${graphId}`);
    return response.data;
  },

  // Health check
  health: async (): Promise<{ status: string }> => {
    const response = await api.get('/api/health');
    return response.data;
  },
};

export default api;
