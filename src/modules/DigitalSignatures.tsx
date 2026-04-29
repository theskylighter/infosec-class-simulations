import { useEffect, useRef } from 'react'
import mermaid from 'mermaid'

export default function DigitalSignatures() {
  const mermaidRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'sans-serif',
    })
    
    if (mermaidRef.current) {
      mermaid.run({ nodes: [mermaidRef.current] }).catch((e) => console.error("Mermaid error:", e))
    }
  }, [])

  const chart = `
    flowchart TD
      subgraph Sender [Sender: Alice]
          M[Message] --> H1[Hash Function]
          H1 --> HD1[Hash Digest]
          HD1 --> Encrypt{Encrypt with<br>Alice's Private Key}
          Encrypt --> Sig[Digital Signature]
          
          M --> Bundle[Message + Signature]
          Sig --> Bundle
      end

      Bundle --> |Transmitted over Insecure Network| ReceiverBundle

      subgraph Receiver [Receiver: Bob]
          ReceiverBundle[Message + Signature]
          ReceiverBundle --> MR[Message]
          ReceiverBundle --> SigR[Signature]

          MR --> H2[Hash Function]
          H2 --> HD2[New Hash Digest]

          SigR --> Decrypt{Decrypt with<br>Alice's Public Key}
          Decrypt --> HDOriginal[Original Hash Digest]

          HD2 --> Compare((Compare))
          HDOriginal --> Compare
          
          Compare -->|Matches| Valid[Signature Valid - Authentic]
          Compare -->|Mismatches| Invalid[Signature Invalid - Tampered/Forged]
      end
      
      style Valid fill:#dcfce7,stroke:#166534,stroke-width:2px,color:#166534
      style Invalid fill:#fee2e2,stroke:#991b1b,stroke-width:2px,color:#991b1b
      style Encrypt fill:#fef08a,stroke:#b45309,stroke-width:2px,color:#92400e
      style Decrypt fill:#bae6fd,stroke:#1d4ed8,stroke-width:2px,color:#1e3a8a
  `

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Digital Signatures</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Ensuring Authenticity, Integrity, and Non-repudiation using asymmetric cryptography.
        </p>
      </header>

      <section className="bg-white rounded-xl shadow border p-6 flex justify-center overflow-x-auto">
        <div ref={mermaidRef} className="mermaid">
          {chart}
        </div>
      </section>

      <section className="bg-white rounded-xl shadow border p-6">
         <h2 className="text-2xl font-bold mb-4">Core Concepts</h2>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg text-blue-900">
             <h3 className="font-bold mb-2 flex items-center gap-2">Authenticity</h3>
             <p className="text-sm">Proves the sender is who they claim to be. Because the signature is decrypted with Alice's Public Key, it must have been encrypted explicitly by Alice's Private Key.</p>
           </div>
           <div className="p-4 bg-green-50 border border-green-100 rounded-lg text-green-900">
             <h3 className="font-bold mb-2 flex items-center gap-2">Integrity</h3>
             <p className="text-sm">Proves the message was not altered in transit. If the message changes, its new hash will differ from the original hash digest inside the signature, causing a mismatch.</p>
           </div>
           <div className="p-4 bg-purple-50 border border-purple-100 rounded-lg text-purple-900">
             <h3 className="font-bold mb-2 flex items-center gap-2">Non-repudiation</h3>
             <p className="text-sm">The sender cannot deny sending the message. Since Alice is the only one possessing her Private Key, she is the only person who could have generated the signature.</p>
           </div>
         </div>
      </section>

      <section className="prose prose-blue max-w-none">
        <h3>Why encrypt the Hash instead of the whole Message?</h3>
        <p>
          Asymmetric encryption (like RSA or ECC) is enormously computationally expensive compared to symmetric encryption and hashing.
          If we had to encrypt a 1-Gigabyte video file with a Private Key to sign it, it would take a phenomenally long time.
        </p>
        <p>
          Instead, we pass the 1-Gigabyte file through a very fast Hash Function (like SHA-256), yielding a small, fixed-size 256-bit hash digest.
          We then asynchronously encrypt <em>just the 256-bit digest</em> with the Private Key. Because cryptographic hashes are collision-resistant, 
          signing the hash is cryptographically identical to signing the entire document—if a single bit of the file changes, the hash changes, invalidating the signature.
        </p>
      </section>
    </div>
  )
}
