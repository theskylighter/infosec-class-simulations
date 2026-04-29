import { useState } from 'react'

const SBOX = [
  0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
  0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
  0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
  0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
  0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
  0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
  0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
  0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
  0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
  0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
  0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
  0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
  0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
  0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
  0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
  0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16
]

const toHex = (n: number) => n.toString(16).padStart(2, '0').toUpperCase()

export default function AES_SubBytes() {
  const [inputHex, setInputHex] = useState('3F')

  const parsed = parseInt(inputHex, 16)
  const isValid = inputHex.length === 2 && !isNaN(parsed)
  
  const byte = isValid ? parsed : 0
  const row = byte >> 4
  const col = byte & 0x0F
  
  const outputByte = SBOX[row * 16 + col]

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">AES SubBytes (S-Box)</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Visualizing the non-linear substitution step in Advanced Encryption Standard.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="bg-slate-900 rounded-xl shadow border border-slate-800 p-6 flex flex-col items-center xl:col-span-2 overflow-x-auto">
          <h2 className="text-xl font-bold mb-4 text-white">16x16 Substitution Box</h2>
          
          <div className="inline-grid grid-cols-17 gap-1 max-w-[800px] text-xs font-mono select-none">
             {/* Header Row */}
             <div className="w-8 h-8"></div>
             {Array.from({ length: 16 }).map((_, i) => (
                <div key={`col-${i}`} className={`w-8 h-8 flex items-center justify-center font-bold font-mono rounded ${
                  isValid && col === i ? 'bg-blue-600 text-white' : 'text-slate-400'
                }`}>
                  x{i.toString(16).toUpperCase()}
                </div>
             ))}
             
             {/* Body Rows */}
             {Array.from({ length: 16 }).map((_, r) => (
                <div className="contents" key={`row-${r}`}>
                  <div className={`w-8 h-8 flex items-center justify-center font-bold font-mono rounded ${
                    isValid && row === r ? 'bg-blue-600 text-white' : 'text-slate-400'
                  }`}>
                    {r.toString(16).toUpperCase()}x
                  </div>
                  {Array.from({ length: 16 }).map((_, c) => {
                    const idx = r * 16 + c
                    const valHex = toHex(SBOX[idx])
                    const isTarget = isValid && r === row && c === col
                    const isRowOrColMatch = isValid && !isTarget && (r === row || c === col)
                    
                    return (
                      <div 
                        key={idx}
                        className={`w-8 h-8 flex flex-col items-center justify-center rounded transition-colors ${
                          isTarget 
                            ? 'bg-emerald-500 text-white font-bold ring-2 ring-white ring-offset-2 ring-offset-slate-900 z-10' 
                            : isRowOrColMatch
                              ? 'bg-slate-700 text-slate-200'
                              : 'bg-slate-800 text-slate-500 hover:bg-slate-700 hover:text-slate-300'
                        }`}
                      >
                        {valHex}
                      </div>
                    )
                  })}
                </div>
             ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow border p-6 flex flex-col space-y-6">
          <h2 className="text-xl font-bold mb-2">Interactive Lookup</h2>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-2">Input Byte (Hex)</label>
             <input 
               type="text" 
               maxLength={2}
               value={inputHex}
               onChange={(e) => setInputHex(e.target.value.replace(/[^0-9a-fA-F]/g, '').toUpperCase())}
               className="w-full font-mono text-2xl px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 uppercase text-center"
               placeholder="00"
             />
          </div>
          
          <div className="flex-1 flex flex-col justify-center items-center space-y-4">
             {isValid ? (
               <>
                 <div className="text-slate-500 font-mono text-center">
                   Row: <strong className="text-blue-600">{toHex(row)[1]}</strong><br/>
                   Col: <strong className="text-blue-600">{toHex(col)[1]}</strong>
                 </div>
                 <div className="text-3xl">&darr;</div>
                 <div className="text-center w-full">
                    <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Substituted Byte</p>
                    <div className="bg-emerald-50 text-emerald-700 text-5xl font-mono font-bold py-6 rounded-xl border-2 border-emerald-200 shadow-sm w-full">
                      {toHex(outputByte)}
                    </div>
                 </div>
               </>
             ) : (
               <p className="text-red-500 font-medium">Please enter a valid 2-character hex byte.</p>
             )}
          </div>
        </section>
      </div>

      <section className="prose prose-blue max-w-none">
        <h3>The AES S-Box</h3>
        <p>
          The <code>SubBytes</code> step in AES is the only <strong>non-linear</strong> operation in the entire cipher. This non-linearity is crucial; without it, the encryption process could be expressed as a large system of linear equations and easily broken using basic linear algebra.
        </p>
        
        <h3>How it works</h3>
        <p>
          During the SubBytes step, every byte of the state matrix is independently substituted using the S-Box table above. 
          To find the replacement for a byte like <code>0x3F</code>:
        </p>
        <ol>
          <li>Take the first nibble (4 bits), which is <code>3</code>, to determine the <strong>row</strong>.</li>
          <li>Take the second nibble, which is <code>F</code>, to determine the <strong>column</strong>.</li>
          <li>Find the intersection in the S-Box. In our example, the value is <code>0x75</code>.</li>
        </ol>

        <h3>Mathematical Origin</h3>
        <p>
          Unlike S-Boxes in older ciphers like DES (which were designed somewhat opaquely to resist differential cryptanalysis), 
          the AES S-Box has a strict mathematical definition. It is calculated by taking the multiplicative inverse of the byte 
          in the finite field <strong>GF(2<sup>8</sup>)</strong>, followed by a specific affine transformation. This mathematical 
          construction guarantees a high level of non-linearity and strict avalanche criteria.
        </p>
      </section>
    </div>
  )
}
