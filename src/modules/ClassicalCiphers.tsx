import { useState } from 'react'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export default function ClassicalCiphers() {
  const [shift, setShift] = useState(3)
  const [plaintext, setPlaintext] = useState('INFORMATION SECURITY')

  const encrypt = (text: string, s: number) => {
    return text.toUpperCase().split('').map(char => {
      const idx = ALPHABET.indexOf(char)
      if (idx === -1) return char // Keep spaces and punctuation
      return ALPHABET[(idx + s) % 26]
    }).join('')
  }

  const ciphertext = encrypt(plaintext, shift)

  // SVG Wheel Generation
  const radiusOuter = 140
  const radiusInner = 100
  const center = 160
  const anglePerChar = 360 / 26

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Classical Ciphers</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Monoalphabetic substitution and the Caesar Cipher.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl shadow border p-6 flex flex-col items-center justify-center">
          <h2 className="text-xl font-bold mb-4 text-center">Caesar Cipher Wheel</h2>
          <svg width="320" height="320" viewBox="0 0 320 320" className="max-w-full h-auto">
            <g id="outer-wheel" transform={`translate(${center}, ${center})`}>
              <circle cx="0" cy="0" r={radiusOuter} fill="#1e293b" />
              {ALPHABET.map((char, i) => {
                const angle = i * anglePerChar
                const textAngle = angle - 90 // Adjust so A is at top
                return (
                  <g key={`outer-${char}`} transform={`rotate(${angle})`}>
                    <line x1="0" y1={-radiusOuter} x2="0" y2={-(radiusOuter - 20)} stroke="#334155" strokeWidth="1" />
                    <text 
                      x="0" y={-(radiusOuter - 10)} 
                      transform={`rotate(${-textAngle} 0 ${-(radiusOuter - 10)})`}
                      fill="#e2e8f0" fontSize="14" fontWeight="bold" textAnchor="middle" alignmentBaseline="central"
                    >
                      {char}
                    </text>
                  </g>
                )
              })}
            </g>
            
            <g 
              id="inner-wheel" 
              transform={`translate(${center}, ${center}) rotate(${shift * anglePerChar})`}
              style={{ transition: 'transform 0.5s ease-in-out' }}
            >
              <circle cx="0" cy="0" r={radiusInner} fill="#3b82f6" />
              {ALPHABET.map((char, i) => {
                const angle = i * anglePerChar
                // The text needs absolute counter-rotation so characters stay relatively upright, but 
                // due to the inner wheel physically rotating, we just render them facing outwards.
                return (
                  <g key={`inner-${char}`} transform={`rotate(${angle})`}>
                    <line x1="0" y1={-radiusInner} x2="0" y2={-(radiusInner - 20)} stroke="#2563eb" strokeWidth="1" />
                    <text 
                      x="0" y={-(radiusInner - 12)} 
                      fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle" alignmentBaseline="central"
                    >
                      {char}
                    </text>
                  </g>
                )
              })}
            </g>
            <circle cx={center} cy={center} r="15" fill="#0f172a" />
          </svg>
          <div className="mt-6 w-full max-w-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rotation Shift (n = {shift})
            </label>
            <input 
              type="range" min="0" max="25" 
              value={shift} 
              onChange={(e) => setShift(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </section>

        <section className="bg-slate-900 rounded-xl shadow border p-6 text-slate-200 flex flex-col justify-center space-y-6">
           <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Plaintext</label>
              <input 
                type="text" 
                value={plaintext}
                onChange={(e) => setPlaintext(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-lg text-white"
                placeholder="Enter text..."
              />
           </div>
           
           <div className="flex justify-center text-slate-500">
             &darr; E_{shift}(x)
           </div>

           <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Ciphertext</label>
              <div className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 font-mono text-lg text-blue-400 min-h-[52px]">
                {ciphertext}
              </div>
           </div>
        </section>
      </div>

      <section className="prose prose-blue max-w-none">
        <h3>Monoalphabetic Substitution</h3>
        <p>
          The Caesar Cipher is one of the simplest and most famous classical ciphers. It is a <em>substitution cipher</em> where each letter in the plaintext is strictly shifted a certain number of places down the alphabet.
        </p>
        <p>
          Mathematically, the encryption process can be expressed with modulo arithmetic:
          <br />
          <code>E<sub>n</sub>(x) = (x + n) mod 26</code>
        </p>
        
        <h3>Vulnerability: Frequency Analysis</h3>
        <p>
          While it may obscure a message from casual observation, a simple substitution cipher provides virtually no cryptographic security today. 
          Because every 'E' in the plaintext becomes the same exact ciphertext letter, an attacker can use <strong>Frequency Analysis</strong>.
        </p>
        <p>
          In the English language, the letters <strong>E, T, A, and O</strong> appear most frequently. By counting the letter occurrences in the ciphertext and mapping the most common symbols to 'E' and 'T', the cipher can be easily broken without knowing the key (shift).
        </p>
      </section>
    </div>
  )
}
