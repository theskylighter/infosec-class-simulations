import { NavLink } from 'react-router-dom'
import { Shield, Fingerprint, HardDrive, Globe, Network, Terminal } from 'lucide-react'

const groups = [
  {
    title: "Phase 2: Cryptography",
    icon: <Fingerprint className="w-4 h-4 mr-2" />,
    items: [
      { path: '/hash-avalanche', name: '1. Hash Avalanche Effect' },
      { path: '/rainbow-tables', name: '2. Rainbow Tables' },
      { path: '/hmac', name: '3. HMAC Inner/Outer Hash' },
      { path: '/digital-signatures', name: '4. Digital Signatures' },
      { path: '/classical-ciphers', name: '5. Classical Ciphers' },
      { path: '/diffie-hellman', name: '6. Diffie-Hellman Exchange' },
      { path: '/des-key-schedule', name: '7. DES Key Schedule' },
      { path: '/aes-subbytes', name: '8. AES SubBytes (S-Box)' },
      { path: '/rsa-encryption', name: '9. RSA Public Key' },
    ]
  },
  {
    title: "Phase 3: Systems & Malware",
    icon: <Terminal className="w-4 h-4 mr-2" />,
    items: [
      { path: '/stack-buffer-overflow', name: '10. Stack Buffer Overflow' },
      { path: '/format-string', name: '11. Format-String' },
      { path: '/ransomware-attack', name: '12. Ransomware Attack' },
    ]
  },
  {
    title: "Phase 4: Web & AI Security",
    icon: <Globe className="w-4 h-4 mr-2" />,
    items: [
      { path: '/csrf-simulation', name: '13. SOP & CSRF Sandbox' },
      { path: '/xss-sqli-sandbox', name: '14. XSS & SQLi Sandbox' },
      { path: '/federated-learning', name: '15. Federated Learning' },
      { path: '/adversarial-ml', name: '16. Adversarial ML' },
    ]
  }
]

export function Sidebar() {
  return (
    <aside className="w-72 bg-slate-950 border-r border-slate-800 flex flex-col h-full text-slate-300">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3 text-white bg-slate-950">
        <div className="bg-blue-600/20 p-2 rounded-lg border border-blue-500/30">
          <Shield className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight leading-tight">InfoSec Sim</h1>
          <span className="text-[10px] text-blue-400 font-mono uppercase tracking-widest">Premium Edition</span>
        </div>
      </div>
      
      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {groups.map((group, i) => (
          <div key={i}>
            <div className="flex items-center px-3 mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
              {group.icon} {group.title}
            </div>
            <div className="space-y-1">
              {group.items.map((m) => (
                <NavLink
                  key={m.path}
                  to={m.path}
                  className={({ isActive }) =>
                    \`block px-3 py-2 rounded-md transition-all duration-200 text-sm \${
                      isActive
                        ? 'bg-blue-600/10 border-l-2 border-blue-500 text-blue-400 font-medium'
                        : 'border-l-2 border-transparent hover:bg-slate-800/50 hover:text-slate-200 text-slate-400'
                    }\`
                  }
                >
                  {m.name}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  )
}
