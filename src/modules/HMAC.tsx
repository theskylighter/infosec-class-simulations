import { useEffect, useRef, useState } from 'react'

export default function HMAC() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [step, setStep] = useState(0)

  // Canvas animation for data flow
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let particles: {x: number, y: number, speed: number, size: number}[] = []

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = 300
    }
    resize()
    window.addEventListener('resize', resize)

    const addParticle = () => {
      particles.push({
        x: 0,
        y: Math.random() * canvas.height,
        speed: 2 + Math.random() * 3,
        size: 2 + Math.random() * 4
      })
    }

    const draw = () => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.2)' // fading trail
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      if (Math.random() < 0.1) addParticle()

      ctx.fillStyle = '#3b82f6'
      particles.forEach((p, i) => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
        p.x += p.speed

        if (p.x > canvas.width) {
          particles.splice(i, 1)
        }
      })

      animationFrameId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">HMAC (Hash-based Message Authentication Code)</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Visualizing the Inner and Outer hash functions.
        </p>
      </header>

      <section className="bg-slate-900 rounded-xl shadow border p-6 relative overflow-hidden text-white">
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full opacity-50 pointer-events-none"
        />
        
        <div className="relative z-10 space-y-8 py-8">
          <div className="flex justify-center gap-8">
            <div className="bg-blue-900 border border-blue-500 p-4 rounded text-center w-32 shadow-lg">
              <div className="font-mono font-bold">K'</div>
              <div className="text-xs text-blue-300">Padded Key</div>
            </div>
            <div className="bg-purple-900 border border-purple-500 p-4 rounded text-center w-32 shadow-lg">
              <div className="font-mono font-bold">Message (m)</div>
              <div className="text-xs text-purple-300">Plaintext</div>
            </div>
          </div>

          <div className="flex justify-center gap-16 text-slate-400">
            <div>&darr;</div>
            <div>&darr;</div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="bg-slate-800 border border-slate-600 p-4 w-64 rounded text-center shadow-lg relative">
              <div className="text-xs text-slate-400 mb-1">Inner Hash</div>
              <div className="font-mono text-sm break-all">H((K' &oplus; ipad) || m)</div>
              <div className="absolute -left-12 top-1/2 -translate-y-1/2 text-xs text-blue-400">ipad = 0x36</div>
            </div>
            
            <div className="text-slate-400">&darr;</div>

            <div className="bg-slate-800 border border-slate-600 p-4 w-64 rounded text-center shadow-lg relative">
              <div className="text-xs text-slate-400 mb-1">Outer Hash</div>
              <div className="font-mono text-sm break-all">H((K' &oplus; opad) || InnerHash)</div>
              <div className="absolute -right-12 top-1/2 -translate-y-1/2 text-xs text-blue-400">opad = 0x5C</div>
            </div>
          </div>

          <div className="flex justify-center text-slate-400">
            <div>&darr;</div>
          </div>

          <div className="flex justify-center">
            <div className="bg-emerald-900 border border-emerald-500 p-4 rounded text-center w-48 shadow-lg">
              <div className="font-mono font-bold text-emerald-300">HMAC Output</div>
            </div>
          </div>
        </div>
      </section>

      <section className="prose prose-blue max-w-none">
        <h3>How HMAC Works</h3>
        <p>
          HMAC is calculated using the formula: <br/>
          <code>HMAC(K, m) = H((K' &oplus; opad) || H((K' &oplus; ipad) || m))</code>
        </p>
        <ul>
          <li><strong>K'</strong> is the original key <code>K</code> padded (or previously hashed if it was too long) to match the block size of the hash function.</li>
          <li><strong>ipad</strong> is the inner pad constant <code>0x36</code> repeated.</li>
          <li><strong>opad</strong> is the outer pad constant <code>0x5C</code> repeated.</li>
          <li><strong>H</strong> is the cryptographic hash function (e.g., SHA-256).</li>
        </ul>
        
        <h3>Defeating Length Extension Attacks</h3>
        <p>
          Standard hashing constructions like <code>H(Key || Message)</code> are vulnerable to <em>length extension attacks</em>. 
          If an attacker knows the hash of <code>Key || Message</code> and the length of the Key, they can append extra data to the message and calculate a valid new hash without knowing the actual Key.
        </p>
        <p>
          HMAC prevents this by hashing twice (the inner and outer hashes). The outer hash acts as a wrap that hides the internal state of the hash function, definitively stopping any length extension vectors.
        </p>
      </section>
    </div>
  )
}
