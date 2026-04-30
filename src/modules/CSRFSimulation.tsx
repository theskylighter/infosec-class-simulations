import { useState, useRef, useEffect } from 'react'

export default function CSRFSimulation() {
  const [balance, setBalance] = useState(1000)
  const [logs, setLogs] = useState<{ id: number, source: string, action: string, status: 'success' | 'blocked', detail: string }[]>([])
  
  // Defense controls
  const [csrfProtectionEnabled, setCsrfProtectionEnabled] = useState(false)
  const [sopEnabled, setSopEnabled] = useState(true)

  const logEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [logs])

  const addLog = (source: string, action: string, status: 'success' | 'blocked', detail: string) => {
    setLogs(prev => [...prev, { id: Date.now() + Math.random(), source, action, status, detail }])
  }

  const resetSimulation = () => {
    setBalance(1000)
    setLogs([])
  }

  const submitLegitimateTransfer = () => {
    const token = csrfProtectionEnabled ? 'VALID_TOKEN_9A8B' : 'none'
    setBalance(prev => Math.max(0, prev - 100))
    addLog('BankSite', 'POST /api/transfer', 'success', \`Authorized transfer of $100. (Token: \${token})\`)
  }

  const triggerCSRFAttack = () => {
    // CSRF exploits the browser's automatic inclusion of ambient credentials (like cookies).
    // The attacker invokes a state-changing POST request without needing to read the response.
    if (csrfProtectionEnabled) {
      addLog('AttackerSite', 'POST bank.local/api/transfer', 'blocked', 'Request rejected: CSRF Token missing or invalid.')
    } else {
      setBalance(prev => Math.max(0, prev - 100))
      addLog('AttackerSite', 'POST bank.local/api/transfer', 'success', 'CSRF Successful! Ambient session cookie sent. Transferred $100.')
    }
  }

  const triggerSOPDataTheft = () => {
    // SOP prevents malicious sites from READING data across origins via JavaScript (Fetch/XHR).
    if (sopEnabled) {
      addLog('AttackerSite', 'fetch("bank.local/api/balance")', 'blocked', 'CORS Error: Blocked by Same-Origin Policy. Cannot read response.')
    } else {
      addLog('AttackerSite', 'fetch("bank.local/api/balance")', 'success', \`SOP Disabled / CORS misconfigured. Stole data: Balance is $\${balance}.\`)
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-4 flex flex-col gap-6 w-full relative">
      <h1 className="text-3xl font-bold text-slate-100">Module 13: SOP & CSRF Simulation</h1>
      <p className="text-slate-300">
        Explore how the <strong>Same-Origin Policy (SOP)</strong> and <strong>Cross-Site Request Forgery (CSRF)</strong> attacks relate. SOP stops an attacker from <em>reading</em> your data across domains, but it doesn't stop the browser from <em>sending</em> state-changing requests (like form submissions) with your cookies attached.
      </p>

      {/* Defense Controls */}
      <div className="bg-slate-800 border border-slate-700 p-4 rounded-lg flex flex-wrap gap-6 items-center">
        <div>
          <h3 className="text-slate-100 font-semibold mb-2">Web Defenses</h3>
          <div className="flex gap-4">
            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input type="checkbox" className="sr-only" checked={sopEnabled} onChange={() => setSopEnabled(!sopEnabled)} />
                <div className={\`block w-10 h-6 rounded-full \${sopEnabled ? 'bg-green-500' : 'bg-slate-600'}\`}></div>
                <div className={\`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition \${sopEnabled ? 'transform translate-x-4' : ''}\`}></div>
              </div>
              <span className="ml-3 text-slate-300 text-sm">Same-Origin Policy (SOP)</span>
            </label>

            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input type="checkbox" className="sr-only" checked={csrfProtectionEnabled} onChange={() => setCsrfProtectionEnabled(!csrfProtectionEnabled)} />
                <div className={\`block w-10 h-6 rounded-full \${csrfProtectionEnabled ? 'bg-green-500' : 'bg-slate-600'}\`}></div>
                <div className={\`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition \${csrfProtectionEnabled ? 'transform translate-x-4' : ''}\`}></div>
              </div>
              <span className="ml-3 text-slate-300 text-sm">Anti-CSRF Tokens</span>
            </label>
          </div>
        </div>
        <button onClick={resetSimulation} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded ml-auto text-sm">
          Reset Simulation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* The Legitimate Bank Site */}
        <div className="border border-blue-500/50 rounded-lg overflow-hidden bg-slate-900 shadow-xl">
          <div className="bg-blue-600/20 px-4 py-2 border-b border-blue-500/50 flex items-center justify-between">
            <span className="text-blue-300 font-mono text-sm">🔒 https://bank.local</span>
            <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">Session: Active</span>
          </div>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-slate-100 mb-4">Secure Bank</h2>
            <div className="mb-6 p-4 bg-slate-800 rounded-lg text-center">
              <div className="text-slate-400 text-sm uppercase tracking-wider mb-1">Current Balance</div>
              <div className={\`text-4xl font-mono \${balance > 0 ? 'text-green-400' : 'text-red-400'}\`}>
                \${balance}.00
              </div>
            </div>
            
            <button 
              onClick={submitLegitimateTransfer}
              disabled={balance <= 0}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded transition-colors"
            >
              Transfer $100 to Friend
            </button>
            {csrfProtectionEnabled && (
              <div className="mt-2 text-xs text-center text-green-400 font-mono">
                Hidden Input: name="csrf_token" value="VALID_TOKEN_9A8B"
              </div>
            )}
          </div>
        </div>

        {/* The Attacker Site */}
        <div className="border border-red-500/50 rounded-lg overflow-hidden bg-slate-900 shadow-xl">
          <div className="bg-red-600/20 px-4 py-2 border-b border-red-500/50 flex items-center justify-between">
            <span className="text-red-300 font-mono text-sm">☠️ https://evil.local</span>
            <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded">CORS/CSRF Testbed</span>
          </div>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-slate-100 mb-4">You've won a FREE iPad!</h2>
            <p className="text-slate-400 mb-6 text-sm">
              This malicious site runs inside the same browser where you're logged into the bank.
            </p>
            
            <div className="space-y-4">
              <div className="bg-slate-800 p-4 rounded border border-slate-700">
                <h4 className="text-slate-200 mt-0 mb-2 font-semibold">1. CSRF Attack (State-Changing POST)</h4>
                <p className="text-xs text-slate-400 mb-3">Tries to forge a transfer by exploiting ambient browser cookies via an invisible form submission.</p>
                <button 
                  onClick={triggerCSRFAttack}
                  className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded text-sm transition-colors"
                >
                  Click to Claim Prize! (Triggers CSRF)
                </button>
              </div>

              <div className="bg-slate-800 p-4 rounded border border-slate-700">
                <h4 className="text-slate-200 mt-0 mb-2 font-semibold">2. Data Theft (Cross-Origin GET)</h4>
                <p className="text-xs text-slate-400 mb-3">Tries to use fetch() to read your bank balance. Usually blocked by SOP unless CORS is dangerously configured.</p>
                <button 
                  onClick={triggerSOPDataTheft}
                  className="w-full border border-red-500 text-red-400 hover:bg-red-950 font-bold py-2 px-4 rounded text-sm transition-colors"
                >
                  fetch('bank.local/api/balance')
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Network Logs */}
      <div className="bg-[#0d1117] border border-slate-700 rounded-lg overflow-hidden flex flex-col h-64 mt-4">
        <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 font-mono text-sm tracking-wide text-slate-300 flex justify-between">
          <span>Browser Network Activity</span>
          <span className="text-slate-500">{logs.length} events</span>
        </div>
        <div className="p-4 overflow-y-auto flex-1 font-mono text-sm space-y-2">
          {logs.length === 0 ? (
            <div className="text-slate-500 italic">Waiting for network requests...</div>
          ) : (
            logs.map(log => (
              <div key={log.id} className="flex flex-col border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className={\`px-2 py-0.5 rounded text-xs \${log.source === 'BankSite' ? 'bg-blue-900 text-blue-300' : 'bg-red-900 text-red-300'}\`}>
                    {log.source}
                  </span>
                  <span className="text-slate-300">{log.action}</span>
                  <span className={\`ml-auto px-2 py-0.5 rounded text-xs uppercase \${log.status === 'success' ? 'bg-green-900 text-green-400' : 'bg-orange-900 text-orange-400'}\`}>
                    {log.status}
                  </span>
                </div>
                <div className="text-slate-500 pl-2 border-l-2 border-slate-700 ml-2">
                  {log.detail}
                </div>
              </div>
            ))
          )}
          <div ref={logEndRef} />
        </div>
      </div>
    </div>
  )
}