import { useState } from 'react'

const mixColors = (color1: string, color2: string) => {
  // A simplistic simulation using CSS color-mix for visual demonstration
  return `color-mix(in srgb, ${color1} 50%, ${color2} 50%)`
}

export default function DiffieHellman() {
  const [aliceSecret, setAliceSecret] = useState('#ef4444') // Red
  const [bobSecret, setBobSecret] = useState('#3b82f6') // Blue
  const publicBase = '#eab308' // Yellow

  // Alice mixes her secret with the public base
  const alicePublic = mixColors(aliceSecret, publicBase)
  
  // Bob mixes his secret with the public base
  const bobPublic = mixColors(bobSecret, publicBase)

  // They exchange public mixtures and mix their own secrets again
  const aliceSharedSecret = mixColors(aliceSecret, bobPublic)
  const bobSharedSecret = mixColors(bobSecret, alicePublic)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Diffie-Hellman Key Exchange</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Establishing a shared secret over an insecure channel via colored paint analogy.
        </p>
      </header>

      <section className="bg-white rounded-xl shadow border p-6">
        <h2 className="text-xl font-bold mb-6 text-center">Color Mixing Analogy</h2>
        
        <div className="flex flex-col items-center space-y-8">
          {/* Public Base */}
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-500 mb-2">Public Base Paint (Common to all)</p>
            <div 
              className="w-16 h-16 rounded-full border-4 border-gray-200 mx-auto shadow-inner"
              style={{ backgroundColor: publicBase }}
              title="Public Base (Generator: g, Prime: p)"
            />
          </div>

          <div className="grid grid-cols-2 gap-16 w-full max-w-2xl">
            {/* Alice's Column */}
            <div className="space-y-6 flex flex-col items-center">
              <h3 className="font-bold text-lg">Alice</h3>
              
              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1">Secret Color (Private Key: a)</p>
                <input 
                  type="color" 
                  value={aliceSecret} 
                  onChange={(e) => setAliceSecret(e.target.value)}
                  className="w-16 h-16 cursor-pointer border-0 p-0 rounded-lg shadow-sm"
                />
              </div>

              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1">Public Mixture (A = g^a mod p)</p>
                <div 
                  className="w-16 h-16 rounded-full border-4 border-gray-200 shadow-inner"
                  style={{ background: alicePublic }}
                />
              </div>
            </div>

            {/* Bob's Column */}
            <div className="space-y-6 flex flex-col items-center">
              <h3 className="font-bold text-lg">Bob</h3>
              
              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1">Secret Color (Private Key: b)</p>
                <input 
                  type="color" 
                  value={bobSecret} 
                  onChange={(e) => setBobSecret(e.target.value)}
                  className="w-16 h-16 cursor-pointer border-0 p-0 rounded-lg shadow-sm"
                />
              </div>

              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1">Public Mixture (B = g^b mod p)</p>
                <div 
                  className="w-16 h-16 rounded-full border-4 border-gray-200 shadow-inner"
                  style={{ background: bobPublic }}
                />
              </div>
            </div>
          </div>

          {/* Exchange & Final Mix */}
          <div className="w-full max-w-2xl border-t border-dashed border-gray-300 pt-8 relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 text-xs font-bold text-gray-400">
              EXCHANGE PUBLIC MIXTURES
            </div>

            <div className="grid grid-cols-2 gap-16">
              <div className="text-center flex flex-col items-center">
                <p className="text-xs text-gray-500 mb-1">Alice's Shared Secret<br/>(B^a mod p)</p>
                <div 
                  className="w-20 h-20 rounded-xl border-4 border-gray-800 shadow-lg"
                  style={{ background: aliceSharedSecret }}
                />
              </div>
              <div className="text-center flex flex-col items-center">
                <p className="text-xs text-gray-500 mb-1">Bob's Shared Secret<br/>(A^b mod p)</p>
                <div 
                  className="w-20 h-20 rounded-xl border-4 border-gray-800 shadow-lg"
                  style={{ background: bobSharedSecret }}
                />
              </div>
            </div>
            
            <p className="text-center mt-6 text-sm font-medium text-green-600 bg-green-50 rounded-lg py-2">
              Note: Both arrive at the exact same final color (Secret + Public + Secret), despite never sending their secret color over the network!
            </p>
          </div>
        </div>
      </section>

      <section className="prose prose-blue max-w-none">
        <h3>The Discrete Logarithm Problem</h3>
        <p>
          The Diffie-Hellman Key Exchange (DHKE) was a groundbreaking protocol that solved the problem of <em>Key Distribution</em>. Before DHKE, parties had to physically meet to share a cryptographic key.
        </p>
        <p>
          The protocol leverages the mathematical difficulty of the <strong>Discrete Logarithm Problem</strong>. In our color analogy above:
        </p>
        <ul>
          <li><strong>Easy:</strong> Mixing two paint colors together.</li>
          <li><strong>Hard:</strong> Taking a mixed color and perfectly separating it back into its original base colors.</li>
        </ul>
        
        <h3>The Mathematical Protocol</h3>
        <ol>
          <li>Alice and Bob agree publicly on a prime modulus <code>p</code> and generator <code>g</code>.</li>
          <li>Alice chooses a secret integer <code>a</code> and sends Bob <code>A = g<sup>a</sup> mod p</code>.</li>
          <li>Bob chooses a secret integer <code>b</code> and sends Alice <code>B = g<sup>b</sup> mod p</code>.</li>
          <li>Alice computes the shared secret: <code>S = B<sup>a</sup> mod p</code>.</li>
          <li>Bob computes the shared secret: <code>S = A<sup>b</sup> mod p</code>.</li>
        </ol>
        <p>
          Because <code>(g<sup>b</sup>)<sup>a</sup> = (g<sup>a</sup>)<sup>b</sup></code>, both Alice and Bob arrive at the exact same shared secret <code>S</code>. An eavesdropper observing the network only sees <code>p</code>, <code>g</code>, <code>A</code>, and <code>B</code>, which is not enough to derive the secret without solving the discrete logarithm.
        </p>
      </section>
    </div>
  )
}
