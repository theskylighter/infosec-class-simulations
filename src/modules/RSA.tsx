import { useState } from 'react'

export default function RSA() {
  const p = 61
  const q = 53
  const n = p * q
  const phi = (p - 1) * (q - 1)
  const eVal = 17
  const dVal = 2753 // 17^-1 mod 3120

  const [message, setMessage] = useState(65)

  // Quick modular exponentiation
  const modExp = (base: number, exp: number, mod: number) => {
    let result = 1
    base = base % mod
    while (exp > 0) {
      if (exp % 2 === 1) result = (result * base) % mod
      exp = Math.floor(exp / 2)
      base = (base * base) % mod
    }
    return result
  }

  const ciphertext = modExp(message, eVal, n)
  const decrypted = modExp(ciphertext, dVal, n)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">RSA Public Key Encryption</h1>
        <p className="text-gray-500 mt-2 text-lg">
          The mathematics of prime factorization and asymmetric cryptography.
        </p>
      </header>

      <section className="bg-white rounded-xl shadow border p-6 flex flex-col space-y-6">
        <h2 className="text-xl font-bold text-center">RSA Math Demonstration</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-4xl mx-auto">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono text-sm space-y-2 text-slate-700">
            <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-2 mb-3">Key Generation (Fixed for Demo)</h3>
            <p>1. Choose Prime <strong className="text-blue-600">p</strong>: {p}</p>
            <p>2. Choose Prime <strong className="text-blue-600">q</strong>: {q}</p>
            <p>3. Compute Modulus <strong className="text-blue-600">n</strong> = p*q: <span className="font-bold bg-blue-100 px-1 rounded">{n}</span></p>
            <p>4. Compute Totient <strong>&phi;(n)</strong> = (p-1)*(q-1): {phi}</p>
            <p>5. Choose <strong className="text-emerald-600">e</strong> (1 &lt; e &lt; &phi;(n), coprime): <span className="font-bold bg-emerald-100 px-1 rounded">{eVal}</span></p>
            <p>6. Compute <strong className="text-red-600">d</strong> (d*e &equiv; 1 mod &phi;(n)): <span className="font-bold bg-red-100 px-1 rounded">{dVal}</span></p>
            <div className="pt-3 border-t border-slate-200 mt-3">
              <p>Public Key: (e: {eVal}, n: {n})</p>
              <p>Private Key: (d: {dVal}, n: {n})</p>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <h3 className="font-bold text-emerald-900 mb-2">Encryption (Public Key)</h3>
              <label className="block text-sm font-medium text-emerald-800 mb-1">Message (M) &lt; n</label>
              <input 
                type="number" 
                min="0" max={n - 1} 
                value={message} 
                onChange={(e) => setMessage(Number(e.target.value))}
                className="w-full bg-white border border-emerald-300 rounded px-3 py-2 font-mono text-emerald-900 focus:ring-emerald-500 focus:border-emerald-500"
              />
              <p className="mt-3 text-sm font-mono text-emerald-800">
                C &equiv; M<sup>e</sup> mod n<br/>
                C &equiv; {message}<sup>{eVal}</sup> mod {n}<br/>
                <span className="text-lg font-bold">C = {ciphertext}</span>
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-bold text-red-900 mb-2">Decryption (Private Key)</h3>
              <p className="text-sm font-mono text-red-800">
                M &equiv; C<sup>d</sup> mod n<br/>
                M &equiv; {ciphertext}<sup>{dVal}</sup> mod {n}<br/>
                <span className="text-lg font-bold">M' = {decrypted}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="prose prose-blue max-w-none">
        <h3>Asymmetric Cryptography</h3>
        <p>
          RSA (Rivest–Shamir–Adleman) is a public-key cryptosystem. Unlike symmetric ciphers like AES where the same key encrypts and decrypts, RSA uses a <strong>Public Key</strong> meant to be shared with everyone, and a <strong>Private Key</strong> kept secret.
        </p>
        
        <h3>The Math Behind It</h3>
        <ul>
          <li><strong>Encryption:</strong> Anyone can take the public key <code>(e, n)</code> and encrypt a message <code>M</code> by raising it to the power of <code>e</code> modulo <code>n</code>.</li>
          <li><strong>Decryption:</strong> Only the owner of the private key <code>(d, n)</code> can reverse it by raising the ciphertext to the power of <code>d</code> modulo <code>n</code>.</li>
        </ul>
        <p>
          This works because of Euler's Totient Theorem. The relationship between <code>e</code> and <code>d</code> ensures that <code>(M<sup>e</sup>)<sup>d</sup> &equiv; M (mod n)</code>.
        </p>

        <h3>Security: Prime Factorization</h3>
        <p>
          The security of RSA relies on the practical difficulty of factoring the product of two large prime numbers. The public key contains <code>n</code> (which is <code>p &times; q</code>). To calculate the private key <code>d</code>, an attacker needs to know <code>p</code> and <code>q</code>. 
        </p>
        <p>
          In our small simulation we used p=61 and q=53. It is trivial for a computer to factor n=3233 into its primes. However, in real RSA implementations, <code>p</code> and <code>q</code> are massive (often 1024 to 2048 bits each), creating a modulus <code>n</code> that is virtually impossible to factor using current classical computing algorithms.
        </p>
      </section>
    </div>
  )
}
