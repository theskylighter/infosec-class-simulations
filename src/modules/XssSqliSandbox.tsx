import { useState } from 'react'

const MOCK_DB = [
  { id: 1, username: 'admin', role: 'administrator', secret: 'FLAG{ADMIN_ACCESS_GRANTED}' },
  { id: 2, username: 'alice', role: 'user', secret: 'alice_secret_password' },
  { id: 3, username: 'bob', role: 'user', secret: 'bob_secret_password' }
]

export default function XssSqliSandbox() {
  const [xssInput, setXssInput] = useState('')
  const [xssSubmitted, setXssSubmitted] = useState('')
  const [isXssProtected, setIsXssProtected] = useState(false)
  const [simulatedAlert, setSimulatedAlert] = useState<string | null>(null)

  const [sqliInput, setSqliInput] = useState('')
  const [sqliResult, setSqliResult] = useState<typeof MOCK_DB | null>(null)
  const [isSqliProtected, setIsSqliProtected] = useState(false)

  const handleXssSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setXssSubmitted(xssInput)
    
    // Simulate an alert popup if a script tag is injected and protection is off
    if (!isXssProtected && /<script>.*alert\((['"]?)(.*?)\1\).*<\/script>/i.test(xssInput)) {
      const match = xssInput.match(/<script>.*alert\((['"]?)(.*?)\1\).*<\/script>/i)
      if (match && match[2]) {
        setSimulatedAlert(match[2])
      } else {
        setSimulatedAlert("XSS Payload Executed!")
      }
    } else {
      setSimulatedAlert(null)
    }
  }

  const handleSqliSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    let results: typeof MOCK_DB = []
    if (isSqliProtected) {
      // Parameterized query simulation: strict exact match mapping to exactly one parameter
      results = MOCK_DB.filter(u => u.username === sqliInput)
    } else {
      // Vulnerable string concatenation simulation
      // e.g., "SELECT * FROM users WHERE username = '" + user_input + "'"
      const payload = sqliInput.toLowerCase()
      // Extremely basic mock SQL evaluation
      if (payload.includes("' or '1'='1") || payload.includes("' or 1=1") || payload.includes("' OR '1'='1' --")) {
        results = MOCK_DB // The WHERE clause evaluates to TRUE for all rows, returning the entire database
      } else {
        results = MOCK_DB.filter(u => u.username === sqliInput)
      }
    }
    setSqliResult(results)
  }

  return (
    <div className="max-w-5xl mx-auto p-4 flex flex-col gap-8 w-full relative">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Module 14: XSS & SQLi Sandbox</h1>
        <p className="text-slate-300 mt-2">
          Explore two of the most common web vulnerabilities: <strong>Cross-Site Scripting (XSS)</strong> and <strong>SQL Injection (SQLi)</strong>. Toggle the defense mechanisms to see how input sanitization and parameterized queries protect web applications.
        </p>
      </div>

      {simulatedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-slate-200 text-black p-6 rounded shadow-2xl border border-slate-400 max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">⚠️</span>
              <h3 className="font-bold text-lg">JavaScript Alert</h3>
            </div>
            <p className="mb-6 font-mono bg-white p-2 rounded border border-slate-300 break-all">{simulatedAlert}</p>
            <div className="flex justify-end">
              <button 
                onClick={() => setSimulatedAlert(null)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* XSS Section */}
        <section className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden flex flex-col shadow-xl">
          <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-200">Reflected XSS</h2>
            <label className="flex items-center cursor-pointer">
              <span className="mr-3 text-slate-300 text-sm">Sanitize Output</span>
              <div className="relative">
                <input type="checkbox" className="sr-only" checked={isXssProtected} onChange={() => setIsXssProtected(!isXssProtected)} />
                <div className={\`block w-10 h-6 rounded-full \${isXssProtected ? 'bg-green-500' : 'bg-slate-600'}\`}></div>
                <div className={\`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition \${isXssProtected ? 'transform translate-x-4' : ''}\`}></div>
              </div>
            </label>
          </div>
          
          <div className="p-6 flex-1 flex flex-col gap-4">
            <p className="text-sm text-slate-400">
              Inject HTML or JavaScript into the comments section. Try: <br/>
              <code className="text-orange-400 text-xs bg-slate-800 px-1 py-0.5 rounded">{'<h1>Huge Text</h1>'}</code> or <br/>
              <code className="text-orange-400 text-xs bg-slate-800 px-1 py-0.5 rounded">{'<script>alert(1)</script>'}</code>
            </p>

            <form onSubmit={handleXssSubmit} className="flex gap-2">
              <input
                type="text"
                value={xssInput}
                onChange={e => setXssInput(e.target.value)}
                placeholder="Leave a comment..."
                className="flex-1 bg-slate-800 border border-slate-600 rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
              />
              <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded">
                Post
              </button>
            </form>

            <div className="mt-4 p-4 border border-dashed border-slate-600 rounded bg-slate-800/50 min-h-[100px]">
              <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Latest Comment:</div>
              {xssSubmitted ? (
                isXssProtected ? (
                  // React safely escapes text by default!
                  <div className="text-slate-300">{xssSubmitted}</div>
                ) : (
                  // Unsafe HTML injection!
                  <div className="text-slate-300" dangerouslySetInnerHTML={{ __html: xssSubmitted }} />
                )
              ) : (
                <div className="text-slate-600 italic">No comments yet.</div>
              )}
            </div>
            
            <div className="mt-auto text-xs font-mono text-slate-500 bg-slate-900 p-2 rounded border border-slate-800">
              Protection: {isXssProtected ? 'React {variable} escaping (Safe)' : 'dangerouslySetInnerHTML (Vulnerable)'}
            </div>
          </div>
        </section>

        {/* SQLi Section */}
        <section className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden flex flex-col shadow-xl">
          <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-200">SQL Injection</h2>
            <label className="flex items-center cursor-pointer">
              <span className="mr-3 text-slate-300 text-sm">Parameterized Query</span>
              <div className="relative">
                <input type="checkbox" className="sr-only" checked={isSqliProtected} onChange={() => setIsSqliProtected(!isSqliProtected)} />
                <div className={\`block w-10 h-6 rounded-full \${isSqliProtected ? 'bg-green-500' : 'bg-slate-600'}\`}></div>
                <div className={\`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition \${isSqliProtected ? 'transform translate-x-4' : ''}\`}></div>
              </div>
            </label>
          </div>
          
          <div className="p-6 flex-1 flex flex-col gap-4">
            <p className="text-sm text-slate-400">
              Lookup user details by username. Try a legitimate user like <code className="text-blue-400 text-xs bg-slate-800 px-1 py-0.5 rounded">alice</code>, or try to bypass the WHERE clause with an injection: <br/>
              <code className="text-orange-400 text-xs bg-slate-800 px-1 py-0.5 rounded">{'alice\' OR \'1\'=\'1'}</code>
            </p>

            <form onSubmit={handleSqliSubmit} className="flex gap-2">
              <input
                type="text"
                value={sqliInput}
                onChange={e => setSqliInput(e.target.value)}
                placeholder="Enter username..."
                className="flex-1 bg-slate-800 border border-slate-600 rounded px-3 py-2 text-slate-200 font-mono focus:outline-none focus:border-red-500"
              />
              <button type="submit" className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded">
                Search
              </button>
            </form>

            <div className="bg-slate-950 p-3 rounded border border-slate-800 text-xs font-mono">
              <span className="text-slate-500">Query Executed: </span><br />
              {isSqliProtected ? (
                <span>
                  <span className="text-blue-400">SELECT</span> * <span className="text-blue-400">FROM</span> users <span className="text-blue-400">WHERE</span> username = <span className="text-green-400">?</span>
                  <br /><span className="text-slate-500 mt-1 inline-block">-- Parameters: [{sqliInput || '...'}]</span>
                </span>
              ) : (
                <span>
                  <span className="text-blue-400">SELECT</span> * <span className="text-blue-400">FROM</span> users <span className="text-blue-400">WHERE</span> username = <span className="text-orange-400">'{sqliInput}'</span>
                </span>
              )}
            </div>

            <div className="mt-2 min-h-[140px]">
              {sqliResult !== null && (
                sqliResult.length > 0 ? (
                  <div className="space-y-2">
                    <div className="text-xs text-green-400 mb-1">{sqliResult.length} Results Found:</div>
                    {sqliResult.map(res => (
                      <div key={res.id} className="bg-slate-800 p-2 rounded border border-slate-700 text-sm flex flex-col gap-1">
                        <span className="font-bold text-slate-300">👤 {res.username} <span className="text-xs font-normal text-slate-500">({res.role})</span></span>
                        <span className="font-mono text-xs text-red-400">{res.secret}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-slate-500 italic p-4 text-center border border-slate-700 rounded bg-slate-800/50">
                    0 Results Found.
                  </div>
                )
              )}
            </div>
          </div>
        </section>

      </div>
    </div>
  )
}
