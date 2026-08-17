import { useState, useEffect } from 'react'

export default function HashAvalanche() {
  const [input, setInput] = useState('Hello World')
  const [hashBits, setHashBits] = useState<number[]>([])

  useEffect(() => {
    let active = true
    async function compute() {
      const encoder = new TextEncoder()
      const data = encoder.encode(input)
      const hashBuffer = await crypto.subtle.digest('SHA-256', data)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      const bits: number[] = []
      
      hashArray.forEach(byte => {
        for (let i = 7; i >= 0; i--) {
          bits.push((byte >> i) & 1)
        }
      })
      if (active) {
        setHashBits(bits)
      }
    }
    compute()
    return () => {
      active = false
    }
  }, [input])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Hash Avalanche Effect</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Explore how flipping a single input bit drasticaly alters the resultant hash block.
        </p>
      </header>

      <section className="bg-white rounded-xl shadow border p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Input String</label>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
          placeholder="Type something here..."
        />
      </section>

      <section className="bg-slate-900 rounded-xl shadow border p-8">
        <h2 className="text-xl font-bold text-white mb-4">SHA-256 Hash Bits (256 bits)</h2>
        <div className="grid grid-cols-[repeat(16,_minmax(0,_1fr))] gap-1 md:gap-2">
          {hashBits.map((bit, idx) => (
             <div 
               key={idx} 
               className={`h-4 w-4 md:h-6 md:w-6 flex items-center justify-center text-[10px] font-bold rounded-sm transition-colors duration-300 ${
                 bit === 1 ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400'
               }`}
             >
               {bit}
             </div>
          ))}
        </div>
      </section>
      
      <section className="prose prose-blue max-w-none">
        <h3>What is the Avalanche Effect?</h3>
        <p>
          In cryptography, the avalanche effect refers to the property where a small change 
          in the input (even just a single bit) results in a drastically different output hash. 
          According to NIST standards, an ideal cryptographic hash function should demonstrate strong 
          collision and preimage resistance. On average, modifying 1 input bit should flip ~50% 
          of the output bits, making it computationally infeasible to predict the output or work backwards.
        </p>
      </section>
    </div>
  )
}
