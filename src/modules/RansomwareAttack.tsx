import { useEffect, useRef } from 'react'
import mermaid from 'mermaid'

export default function RansomwareAttack() {
  const mermaidRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'loose',
      fontFamily: 'sans-serif',
    })
    
    if (mermaidRef.current) {
      mermaid.run({ nodes: [mermaidRef.current] }).catch((e) => console.error("Mermaid error:", e))
    }
  }, [])

  const chart = `
    timeline
    title WannaCry Ransomware Execution Timeline
    section Initial Infection
      Phishing Email & Malicious Attachment : User clicks link
      Payload Execution : Malware unpacks on target system
    section Lateral Movement
      SMBv1 Exploitation (EternalBlue) : Scans local network for port 445
      DoublePulsar Backdoor : Injects payload into vulnerable systems
      Worm Propagation : Rapidly spreads across the enterprise
    section Data Encryption
      RSA-2048 Key Generation : Unique public key for the victim
      AES-128 File Encryption : Local files encrypted with AES
      Append .WCRY Extension : Modifies file metadata
    section Extortion
      Kill Switch Check : Tries to contact unregistered domain
      Ransom Note Display : Changes wallpaper, demands Bitcoin
      Countdown Timer : Threatens data loss if unpaid
  `

  return (
    <div className="max-w-4xl mx-auto p-4 flex flex-col gap-6 w-full relative">
      <h1 className="text-3xl font-bold text-slate-100">Module 12: Ransomware & Cryptovirology</h1>
      <p className="text-slate-300">
        Ransomware attacks employ hybrid cryptography (symmetric AES + asymmetric RSA) and often couple with worm-like capabilities to spread laterally across a network. 
        This module visualizes the execution pipeline of typical modern ransomware (using the notorious 2017 WannaCry global epidemic as an example).
      </p>

      <div className="bg-slate-800 border border-slate-700 p-6 rounded-lg shadow-lg relative min-h-[500px]">
        <div ref={mermaidRef} className="mermaid flex justify-center text-center">
          {chart}
        </div>
      </div>

      <div className="bg-slate-700/50 p-6 rounded-lg text-slate-300 border border-slate-600">
        <h2 className="text-xl font-semibold mb-2">Cryptovirology Breakdown</h2>
        <ul className="list-disc list-inside space-y-2 pl-4">
          <li><strong>Symmetric Encryption (AES):</strong> Used to quickly lock thousands of files on the victim's drive.</li>
          <li><strong>Asymmetric Encryption (RSA):</strong> The AES key is immediately encrypted using a unique public RSA key generated for the victim. The attacker holds the corresponding private key on their C2 server.</li>
          <li><strong>Worm Capabilities:</strong> Like the EternalBlue exploit used by WannaCry, ransomware often packages self-propagating exploits to infect unpatched machines on the local network without user interaction.</li>
          <li><strong>The Kill Switch:</strong> A hardcoded domain check that halted the ransomware if a response was received (famously registered by Marcus Hutchins to stop WannaCry from spreading).</li>
        </ul>
      </div>
    </div>
  )
}
