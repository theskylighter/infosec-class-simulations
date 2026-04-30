import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'

type SimulationState = 'idle' | 'broadcasting' | 'training' | 'aggregating'

export default function FederatedLearning() {
  const d3Container = useRef<HTMLDivElement>(null)
  const [simState, setSimState] = useState<SimulationState>('idle')
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (!d3Container.current) return

    const width = 600
    const height = 400
    
    // Clear previous SVG
    d3.select(d3Container.current).selectAll('*').remove()

    const svg = d3.select(d3Container.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .style('background', '#0f172a') // slate-950
      .style('border-radius', '0.5rem')

    const serverPos = { x: width / 2, y: height / 2 }
    const clients = [
      { id: 1, angle: -Math.PI / 2 + 0.5, r: 120 },
      { id: 2, angle: -Math.PI / 2 - 0.5, r: 120 },
      { id: 3, angle: Math.PI / 2 + 0.5, r: 120 },
      { id: 4, angle: Math.PI / 2 - 0.5, r: 120 },
      { id: 5, angle: Math.PI + 0.2, r: 130 },
      { id: 6, angle: 0 - 0.2, r: 130 },
    ].map(c => ({
      ...c,
      x: serverPos.x + c.r * Math.cos(c.angle),
      y: serverPos.y + c.r * Math.sin(c.angle)
    }))

    // Draw links
    svg.selectAll('.link')
      .data(clients)
      .enter()
      .append('line')
      .attr('class', 'link')
      .attr('x1', serverPos.x)
      .attr('y1', serverPos.y)
      .attr('x2', d => d.x)
      .attr('y2', d => d.y)
      .attr('stroke', '#334155') // slate-700
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,4')

    // Draw lines for packets
    const linkGroup = svg.append('g').attr('class', 'packet-group')

    // Draw server
    const serverGroup = svg.append('g')
      .attr('transform', \`translate(\${serverPos.x}, \${serverPos.y})\`)

    serverGroup.append('circle')
      .attr('class', 'server-node')
      .attr('r', 35)
      .attr('fill', '#3b82f6') // blue-500
      .attr('stroke', '#60a5fa')
      .attr('stroke-width', 3)

    serverGroup.append('text')
      .text('Central Server')
      .attr('text-anchor', 'middle')
      .attr('y', -45)
      .attr('fill', '#94a3b8')
      .attr('font-size', '12px')
      .attr('font-family', 'sans-serif')
      
    serverGroup.append('text')
      .text('Global Model')
      .attr('text-anchor', 'middle')
      .attr('y', 5)
      .attr('fill', '#ffffff')
      .attr('font-size', '10px')
      .attr('font-family', 'sans-serif')
      .attr('font-weight', 'bold')

    // Draw clients
    const clientGroups = svg.selectAll('.client')
      .data(clients)
      .enter()
      .append('g')
      .attr('class', 'client')
      .attr('transform', d => \`translate(\${d.x}, \${d.y})\`)

    clientGroups.append('circle')
      .attr('class', 'client-node')
      .attr('r', 25)
      .attr('fill', '#64748b') // slate-500
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 2)

    clientGroups.append('text')
      .text(d => \`Client \${d.id}\`)
      .attr('text-anchor', 'middle')
      .attr('y', 40)
      .attr('fill', '#cbd5e1')
      .attr('font-size', '10px')
      .attr('font-family', 'sans-serif')
      
    clientGroups.append('text')
      .text('Local Data')
      .attr('text-anchor', 'middle')
      .attr('y', 4)
      .attr('fill', '#ffffff')
      .attr('font-size', '8px')
      .attr('font-family', 'sans-serif')

    // Animations based on state
    if (simState === 'broadcasting') {
      serverGroup.select('.server-node')
        .transition().duration(500)
        .attr('fill', '#2563eb') // darker blue
        .transition().duration(500)
        .attr('fill', '#3b82f6')

      linkGroup.selectAll('.packet')
        .data(clients)
        .enter()
        .append('circle')
        .attr('class', 'packet')
        .attr('r', 5)
        .attr('fill', '#60a5fa') // blue-400
        .attr('cx', serverPos.x)
        .attr('cy', serverPos.y)
        .transition()
        .duration(1500)
        .ease(d3.easeCubicInOut)
        .attr('cx', d => d.x)
        .attr('cy', d => d.y)
        .remove()
        .on('end', (d, i) => {
          if (i === clients.length - 1) setTimeout(() => setSimState('training'), 200)
        })
    } else if (simState === 'training') {
      clientGroups.select('.client-node')
        .transition()
        .duration(500)
        .attr('fill', '#10b981') // emerald-500
        .attr('stroke', '#34d399')
        .transition()
        .delay(1000)
        .duration(500)
        .attr('fill', '#64748b')
        .attr('stroke', '#94a3b8')
        .on('end', (d, i) => {
          if (i === clients.length - 1) setTimeout(() => setSimState('aggregating'), 200)
        })
    } else if (simState === 'aggregating') {
      linkGroup.selectAll('.packet')
        .data(clients)
        .enter()
        .append('circle')
        .attr('class', 'packet')
        .attr('r', 5)
        .attr('fill', '#34d399') // emerald-400
        .attr('cx', d => d.x)
        .attr('cy', d => d.y)
        .transition()
        .duration(1500)
        .ease(d3.easeCubicInOut)
        .attr('cx', serverPos.x)
        .attr('cy', serverPos.y)
        .remove()
        .on('end', (d, i) => {
          if (i === clients.length - 1) {
            serverGroup.select('.server-node')
              .transition().duration(500)
              .attr('fill', '#8b5cf6') // purple-500
              .transition().duration(500)
              .attr('fill', '#3b82f6')
            setTimeout(() => {
              setRound(r => r + 1)
              setSimState('idle')
            }, 1000)
          }
        })
    }
  }, [simState])

  const handleStart = () => {
    if (simState === 'idle') {
      setSimState('broadcasting')
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-4 flex flex-col gap-6 w-full relative">
      <h1 className="text-3xl font-bold text-slate-100">Module 15: Federated Learning</h1>
      <p className="text-slate-300">
        In <strong>Federated Learning</strong>, a central model is trained collaboratively across decentralized edge devices (clients) holding local data samples, without exchanging them. This defends against data leakage by keeping sensitive user data on the device.
      </p>

      <div className="flex gap-4">
        <button 
          onClick={handleStart}
          disabled={simState !== 'idle'}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded transition-colors"
        >
          {simState === 'idle' ? 'Start Training Round' : 'Simulation Running...'}
        </button>
        <div className="bg-slate-800 border border-slate-700 rounded px-4 py-2 flex items-center gap-3">
          <span className="text-slate-400 font-mono text-sm uppercase tracking-wider">Completed Rounds:</span>
          <span className="text-2xl font-bold text-emerald-400 font-mono">{round}</span>
        </div>
      </div>

      <div className="flex gap-6 items-start">
        {/* D3 Visualization */}
        <div className="bg-[#0f172a] rounded-lg shadow-xl border border-slate-800 overflow-hidden" ref={d3Container}></div>
        
        {/* Info Panel */}
        <div className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-slate-200 mb-4">Training Timeline</h2>
          <ul className="space-y-4">
            <li className={\`flex items-start gap-3 \${simState === 'broadcasting' ? 'opacity-100' : 'opacity-40'}\`}>
              <div className="mt-1 bg-blue-500 w-3 h-3 rounded-full shrink-0"></div>
              <div>
                <strong className="text-slate-200 block">1. Broadcast Global Model</strong>
                <span className="text-sm text-slate-400">The central server sends the current global model weights to a subset of clients.</span>
              </div>
            </li>
            <li className={\`flex items-start gap-3 \${simState === 'training' ? 'opacity-100' : 'opacity-40'}\`}>
              <div className="mt-1 bg-emerald-500 w-3 h-3 rounded-full shrink-0"></div>
              <div>
                <strong className="text-slate-200 block">2. Local Training</strong>
                <span className="text-sm text-slate-400">Each client locally computes an update (gradients) by training the model on its private data.</span>
              </div>
            </li>
            <li className={\`flex items-start gap-3 \${simState === 'aggregating' ? 'opacity-100' : 'opacity-40'}\`}>
              <div className="mt-1 bg-purple-500 w-3 h-3 rounded-full shrink-0"></div>
              <div>
                <strong className="text-slate-200 block">3. Aggregation (FedAvg)</strong>
                <span className="text-sm text-slate-400">Clients send their updates back to the server, which aggregates them (e.g., averages them) to create a new, improved global model. The raw data never leaves the clients.</span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
