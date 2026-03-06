import React, { useState, useCallback, useRef } from 'react';
import { ReactFlow, addEdge, Background, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Terminal, Search } from 'lucide-react';

const initialNodes = [
  { id: '1', data: { label: 'Target: Admin' }, position: { x: 250, y: 5 }, type: 'input' },
];

function App() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState([]);
  const [username, setUsername] = useState('');
  const ws = useRef(null);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), []);

  const runSherlock = () => {
    if (!username) return;
    
    // Réinitialise le graph avec le pseudo cible
    const rootNode = { id: username, data: { label: `User: ${username}` }, position: { x: 250, y: 100 } };
    setNodes([rootNode]);
    setEdges([]);

    ws.current = new WebSocket(`ws://localhost:8000/ws/sherlock/${username}`);

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'log' && data.message.includes(']')) {
        // Si Sherlock trouve un lien, on crée un nœud
        const platform = data.message.split(':')[0];
        const url = data.message.split(': ')[1];
        
        const newNodeId = `node-${Math.random()}`;
        const newNode = {
          id: newNodeId,
          data: { label: platform },
          position: { x: Math.random() * 500, y: Math.random() * 500 },
          style: { background: '#064e3b', color: '#fff', border: '1px solid #059669' }
        };

        setNodes((nds) => [...nds, newNode]);
        setEdges((eds) => [...eds, { id: `e-${newNodeId}`, source: username, target: newNodeId }]);
      }
    };
  };

  return (
    <div className="h-screen w-screen bg-black flex flex-col">
      {/* Header / Input */}
      <div className="p-4 bg-gray-900 border-b border-green-900 flex gap-4 items-center">
        <h1 className="text-green-500 font-bold flex items-center gap-2"><Terminal size={20}/> OMNILINK</h1>
        <input 
          className="bg-black border border-green-800 p-1 text-green-400 outline-none"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Pseudo..."
        />
        <button onClick={runSherlock} className="bg-green-700 text-white px-4 py-1 hover:bg-green-600 transition-colors">
          PIVOT_SCAN
        </button>
      </div>

      {/* Mindmap Area */}
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onConnect={onConnect}
          fitView
          colorMode="dark"
        >
          <Background color="#111" gap={20} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}

export default App;