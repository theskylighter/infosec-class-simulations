import { useState, useEffect, useRef } from 'react'

export default function AdversarialML() {
  const [epsilon, setEpsilon] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Predictions based on the noise (epsilon)
  const predictions = [
    { label: 'Panda', confidence: Math.max(0, 99 - epsilon * 2) },
    { label: 'Gibbon', confidence: Math.min(99, epsilon * 2.5) },
    { label: 'Sloth', confidence: Math.max(1, 10 - Math.abs(epsilon - 20)) },
  ].sort((a, b) => b.confidence - a.confidence)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    
    // Draw "base image" (a simple abstract pattern to represent a Panda)
    ctx.clearRect(0, 0, width, height)
    
    // Base colors roughly resembling a panda
    const baseColors = ['#ffffff', '#000000', '#f3f4f6', '#334155']
    
    // Generate a standard pseudo-random image using a consistent seed so it doesn't flicker
    let seed = 12345
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }

    const imgData = ctx.createImageData(width, height)
    
    // Fill background abstractly
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4
        
        // Base structure
        const isDark = Math.sin(x / 20) * Math.cos(y / 20) > 0.5
        const r = isDark ? 30 : 240
        const g = isDark ? 30 : 240
        const b = isDark ? 30 : 240
        
        // Add adversarial noise based on epsilon
        // Noise pattern is targeted, high frequency
        const noisePattern = Math.sin(x * 123.4) * Math.cos(y * 432.1)
        const noise = (noisePattern * epsilon * 2.5)
        
        imgData.data[i] = Math.min(255, Math.max(0, r + noise))     // R
        imgData.data[i+1] = Math.min(255, Math.max(0, g + noise))   // G
        imgData.data[i+2] = Math.min(255, Math.max(0, b + noise))   // B
        imgData.data[i+3] = 255                                     // Alpha
      }
    }
    
    ctx.putImageData(imgData, 0, 0)
    
    // Add an overlay text for dramatic effect
    ctx.fillStyle = 'rgba(255, 0, 0, 0.7)'
    ctx.font = '24px monospace'
    if (epsilon > 30) {
      ctx.fillText('+ NOISE', 50, 100)
    }

  }, [epsilon])

  return (
    <div className="max-w-5xl mx-auto p-4 flex flex-col gap-6 w-full relative">
      <h1 className="text-3xl font-bold text-slate-100">Module 16: Adversarial Machine Learning</h1>
      <p className="text-slate-300">
        AI models are vulnerable to <strong>Adversarial Evasion Attacks</strong>. By adding carefully calculated, imperceptible noise (often represented as epsilon $ε$) to an input image, an attacker can trick a neural network into confidently predicting the wrong class.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mt-4">
        {/* Visualizer */}
        <div className="bg-slate-800 p-6 border border-slate-700 rounded-lg shadow-xl flex flex-col items-center">
          <h2 className="text-xl font-bold text-slate-200 mb-4">Input Image</h2>
          
          <div className="relative rounded overflow-hidden border-4 border-slate-900 shadow-2xl">
            <canvas 
              ref={canvasRef} 
              width={200} 
              height={200} 
              className="bg-slate-900"
            />
          </div>
          
          <div className="w-full mt-8">
            <div className="flex justify-between text-sm text-slate-400 mb-2">
              <span>Original Image</span>
              <span className="font-mono text-orange-400">ε = {epsilon}%</span>
              <span>Adversarial Noise</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="50" 
              value={epsilon} 
              onChange={(e) => setEpsilon(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <p className="text-xs text-slate-500 mt-4 text-center">
              Drag the slider to increase adversarial noise. Notice how the image remains mostly recognizable to humans, but destroys the model's confidence.
            </p>
          </div>
        </div>

        {/* Prediction Results */}
        <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 shadow-xl">
          <h2 className="text-xl font-bold text-slate-200 mb-6">Model Predictions</h2>
          
          <div className="space-y-6">
            {predictions.map((pred, i) => (
              <div key={pred.label} className="relative">
                <div className="flex justify-between items-end mb-1">
                  <span className={\`font-bold \${i === 0 ? (pred.label === 'Panda' ? 'text-green-400' : 'text-red-400') : 'text-slate-400'}\`}>
                    {pred.label}
                  </span>
                  <span className="text-slate-300 font-mono">{pred.confidence.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-3">
                  <div 
                    className={\`h-3 rounded-full transition-all duration-300 \${i === 0 ? (pred.label === 'Panda' ? 'bg-green-500' : 'bg-red-500') : 'bg-slate-500'}\`} 
                    style={{ width: \`\${pred.confidence}%\` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 p-4 bg-slate-800 rounded border border-slate-700">
            <h3 className="text-slate-300 font-semibold mb-2">Classification Result:</h3>
            <div className="text-2xl font-mono text-center py-2 bg-slate-950 rounded border border-slate-800 text-white">
              {predictions[0].label === 'Panda' ? (
                <span className="text-green-400">PANDA (Correct)</span>
              ) : (
                <span className="text-red-400">GIBBON (Evasion Success!)</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
