import { NavLink } from 'react-router-dom'
import { Shield } from 'lucide-react'

const modules = [
  { path: '/hash-avalanche', name: 'Hash Avalanche Effect' },
  { path: '/rainbow-tables', name: 'Password Salting & Rainbow Tables' },
  { path: '/hmac', name: 'HMAC Inner/Outer Hash' },
  { path: '/digital-signatures', name: 'Digital Signatures' },
  { path: '/classical-ciphers', name: 'Classical Ciphers' },
  { path: '/diffie-hellman', name: 'Diffie-Hellman Exchange' },
  { path: '/des-key-schedule', name: 'DES Key Schedule' },
  { path: '/aes-subbytes', name: 'AES SubBytes (S-Box)' },
  { path: '/rsa-encryption', name: 'RSA Public Key' },
  { path: '/stack-buffer-overflow', name: 'Stack Buffer Overflow' },
  { path: '/format-string', name: 'Format-String' },
]

export function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full text-slate-300">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3 text-white">
        <Shield className="w-8 h-8 text-blue-400" />
        <h1 className="font-bold text-xl tracking-tight">InfoSec Sim</h1>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        <div className="px-3 pb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mt-4">
          Cryptography
        </div>
        {modules.map((m) => (
          <NavLink
            key={m.path}
            to={m.path}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-md transition-colors text-sm ${
                isActive
                  ? 'bg-blue-600 border-l-4 border-blue-400 text-white shadow-sm'
                  : 'hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            {m.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
