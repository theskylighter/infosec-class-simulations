import { useState } from 'react'

// PC-1 Table (56 bits), values are 1-based indices from the 64-bit input key
const PC1_TABLE = [
  57, 49, 41, 33, 25, 17, 9,
  1, 58, 50, 42, 34, 26, 18,
  10, 2, 59, 51, 43, 35, 27,
  19, 11, 3, 60, 52, 44, 36,
  63, 55, 47, 39, 31, 23, 15,
  7, 62, 54, 46, 38, 30, 22,
  14, 6, 61, 53, 45, 37, 29,
  21, 13, 5, 28, 20, 12, 4
]

export default function DES() {
  // Initialize with a random 64-bit key
  const [key, setKey] = useState<number[]>(() =>
    Array.from({ length: 64 }, () => Math.random() > 0.5 ? 1 : 0)
  )

  const toggleBit = (idx: number) => {
    const newKey = [...key]
    newKey[idx] = newKey[idx] === 1 ? 0 : 1
    setKey(newKey)
  }

  const randomize = () => {
    setKey(Array.from({ length: 64 }, () => Math.random() > 0.5 ? 1 : 0))
  }

  // Apply Permuted Choice 1
  const pc1Output = PC1_TABLE.map(pos => key[pos - 1])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">DES Key Schedule</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Permuted Choice 1 (PC-1) - Parity Drop and Bit Permutation.
        </p>
      </header>

      <section className="bg-slate-900 rounded-xl shadow border border-slate-800 p-6 text-white text-sm">
        <div className="flex justify-between items-center mb-6">
           <h2 className="text-xl font-bold">64-bit Input Key</h2>
           <button 
             onClick={randomize} 
             className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
           >
             Randomize Key
           </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* 64-bit original */}
          <div>
             <h3 className="font-bold text-slate-400 mb-4 text-center">Original Key (64 bits)</h3>
             <div className="grid grid-cols-8 gap-1 max-w-[280px] mx-auto">
               {key.map((bit, i) => {
                 const isParity = (i + 1) % 8 === 0;
                 return (
                   <button
                     key={i}
                     onClick={() => toggleBit(i)}
                     className={`w-8 h-8 rounded flex items-center justify-center font-mono font-bold transition-colors ${
                       isParity 
                         ? 'bg-red-900/50 text-red-300 border border-red-800/80 hover:bg-red-800' 
                         : (bit ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-slate-800 text-slate-400 hover:bg-slate-700')
                     }`}
                     title={`Bit ${i + 1}${isParity ? ' (Parity)' : ''}`}
                   >
                     {bit}
                   </button>
                 )
               })}
             </div>
             <p className="text-center text-slate-500 mt-4 text-xs font-medium">Click bits to toggle. Red bits are parity bits (every 8th bit).</p>
          </div>

          {/* 56-bit PC-1 */}
          <div>
             <h3 className="font-bold text-slate-400 mb-4 text-center">After PC-1 (56 bits)</h3>
             <div className="grid grid-cols-7 gap-1 max-w-[245px] mx-auto">
               {pc1Output.map((bit, i) => (
                 <div
                   key={i}
                   className={`w-8 h-8 rounded flex items-center justify-center font-mono font-bold ${
                     bit ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                   }`}
                   title={`PC-1 Output Bit ${i + 1} (From Input Bit ${PC1_TABLE[i]})`}
                 >
                   {bit}
                 </div>
               ))}
             </div>
             <p className="text-center text-slate-500 mt-4 text-xs font-medium">Parity bits strictly dropped; remaining 56 bits permuted.</p>
          </div>
        </div>
      </section>

      <section className="prose prose-blue max-w-none">
        <h3>DES Key Generation</h3>
        <p>
          The Data Encryption Standard (DES) accepts a 64-bit key, but its actual cryptographic strength is only 56 bits. 
          This is because every 8th bit is designated as a <em>parity bit</em>, traditionally used for hardware error detection.
        </p>
        
        <h3>Permuted Choice 1 (PC-1)</h3>
        <p>
          The first transformation in the DES Key Schedule is <strong>PC-1</strong>. It performs two operations simultaneously based on a fixed routing table:
        </p>
        <ul>
          <li><strong>Parity Drop:</strong> It completely discards the bits located at positions 8, 16, 24, 32, 40, 48, 56, and 64 (the red bits above).</li>
          <li><strong>Permutation:</strong> It physically scrambles the remaining 56 bits logic. If you toggle a blue bit in the left grid, you will see its corresponding mapped bit flip in the right grid.</li>
        </ul>
        
        <h3>Subsequent Subkeys (PC-2)</h3>
        <p>
          From here, the 56 bits are split into two 28-bit halves (referred to as <code>C<sub>0</sub></code> and <code>D<sub>0</sub></code>). 
          In each of the 16 encryption rounds of DES, these halves are rotated left by 1 or 2 positions, and then passed through another table called <strong>PC-2</strong>. 
          PC-2 drops 8 more bits to yield the 48-bit subkey needed for the Feistel network's F-function.
        </p>
      </section>
    </div>
  )
}
