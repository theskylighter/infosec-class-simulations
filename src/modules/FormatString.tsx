import { useState, useMemo } from 'react'

const INITIAL_STACK = [
  { addr: '0x7fffffffdfc0', val: 0x00000001, desc: 'argc', hex: '0x00000001' },
  { addr: '0x7fffffffdfc4', val: 0x41414141, desc: 'Local Buffer', hex: '0x41414141' },
  { addr: '0x7fffffffdfc8', val: 0xdeadbeef, desc: 'Saved EBP', hex: '0xdeadbeef' },
  { addr: '0x7fffffffdfcc', val: 0x53454352, desc: 'Secret Flag (SECR)', hex: '0x53454352' },
  { addr: '0x7fffffffdfd0', val: 0x45543132, desc: 'Secret Flag (ET12)', hex: '0x45543132' },
  { addr: '0x7fffffffdfd4', val: 0x080484e5, desc: 'Return Addr', hex: '0x080484e5' },
]

interface StackItem {
  addr: string
  val: number
  desc: string
  hex: string
}

export default function FormatString() {
  const [inputStr, setInputStr] = useState('Hello %p %p %x')
  
  // Simulation Logic
  const { outputText, accessedIndices, modifiedStack } = useMemo(() => {
    let out = ''
    let stackPointer = 0
    let chars = 0
    const accessed = new Set<number>()
    const stack = JSON.parse(JSON.stringify(INITIAL_STACK)) // Deep copy
    
    // Simplistic format string parser
    // This regex splits by format specifiers but keeps them in the array
    const parts = inputStr.split(/(%[psxn])/g)
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      if (part === '%p' || part === '%x') {
        if (stackPointer < stack.length) {
          accessed.add(stackPointer)
          const val = stack[stackPointer].hex
          out += part === '%p' ? val : val.replace('0x', '')
          chars += (part === '%p' ? val.length : val.length - 2)
          stackPointer++
        } else {
          out += '(nil)'
          chars += 5
        }
      } else if (part === '%s') {
        if (stackPointer < stack.length) {
          accessed.add(stackPointer)
          out += 'SEGFAULT'
          break // program crashes
        }
      } else if (part === '%n') {
        if (stackPointer < stack.length) {
          accessed.add(stackPointer)
          stack[stackPointer].val = chars
          stack[stackPointer].hex = `0x${chars.toString(16).padStart(8, '0')}`
          stackPointer++
        }
      } else if (part.startsWith('%')) { // unsupported specifier (e.g. %d but we just output it literally for simplicity here if not matched by regex)
        out += part
        chars += part.length
      } else {
        out += part
        chars += part.length
      }
    }
    
    return { outputText: out, accessedIndices: accessed, modifiedStack: stack }
  }, [inputStr])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Format-String Vulnerability</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Unsanitized input evaluated as code in <code>printf()</code> families.
        </p>
      </header>

      <section className="bg-slate-900 rounded-xl shadow border border-slate-800 p-6 flex flex-col xl:flex-row gap-8 text-slate-300">
        <div className="flex-1 space-y-6">
           <div>
             <h2 className="text-xl font-bold text-white mb-2">Vulnerable Code</h2>
             <div className="bg-slate-800 p-4 rounded-md font-mono text-sm text-blue-300 shadow-inner">
               <span className="text-purple-400">void</span> <span className="text-yellow-200">log_message</span>(<span className="text-purple-400">char</span>* user_input) {'{'}
               <br/>&nbsp;&nbsp;<span className="text-slate-400">// Vulnerable: user_input is passed directly as the format string!</span>
               <br/>&nbsp;&nbsp;<span className="text-slate-400">// Correct way: printf("%s", user_input);</span>
               <br/>&nbsp;&nbsp;<span className="text-yellow-200">printf</span>(user_input); 
               <br/>{'}'}
             </div>
           </div>

           <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                User Input String:
              </label>
              <input 
                type="text" 
                value={inputStr}
                onChange={(e) => setInputStr(e.target.value)}
                className="w-full font-mono text-lg px-4 py-3 bg-slate-950 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-inner"
                placeholder="e.g., Hello %p %p"
              />
              <div className="mt-2 flex gap-2 text-xs">
                <button onClick={() => setInputStr('%p %p %p %p')} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 transition-colors">Leak Stack (%p)</button>
                <button onClick={() => setInputStr('AAAA%p%p%s')} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 transition-colors">Crash (%s)</button>
                <button onClick={() => setInputStr('Payload%n')} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 transition-colors">Write (%n)</button>
              </div>
           </div>

           <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Console Output:</label>
              <div className="w-full bg-black border border-slate-800 rounded-lg p-4 font-mono text-emerald-400 min-h-[100px] break-all shadow-inner relative">
                {outputText.includes('SEGFAULT') ? (
                  <span className="text-red-500 font-bold bg-red-950/50 px-2 py-1 rounded">Segmentation fault (core dumped)</span>
                ) : (
                  <span>{outputText || ' '}</span>
                )}
                <div className="absolute top-2 right-2 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                </div>
              </div>
           </div>
        </div>

        <div className="flex-1">
          <h2 className="text-xl font-bold text-white mb-2 text-center">Simulated Stack Memory</h2>
          <p className="text-xs text-center text-slate-500 mb-4"><code>printf</code> pulls subsequent arguments from here if format tokens are supplied.</p>
          
          <div className="flex flex-col max-w-sm mx-auto border border-slate-700 rounded-md overflow-hidden font-mono text-sm shadow-xl">
             <div className="bg-slate-800 grid grid-cols-12 px-3 py-2 text-slate-400 text-xs font-bold uppercase border-b border-slate-700">
               <div className="col-span-5">Address</div>
               <div className="col-span-4 text-center">Value (Hex)</div>
               <div className="col-span-3 text-right">Data</div>
             </div>
             
             {modifiedStack.map((cell: StackItem, idx: number) => {
               const isAccessed = accessedIndices.has(idx);
               const isModified = cell.val !== INITIAL_STACK[idx].val;

               let bgClass = 'bg-slate-900'
               let borderClass = 'border-slate-800/50'
               
               if (isModified) {
                 bgClass = 'bg-red-900/30'
                 borderClass = 'border-red-900/50'
               } else if (isAccessed) {
                 bgClass = 'bg-blue-900/30'
                 borderClass = 'border-blue-900/50'
               }

               return (
                 <div key={idx} className={`grid grid-cols-12 px-3 py-2 border-b last:border-b-0 items-center transition-colors duration-300 ${bgClass} ${borderClass}`}>
                    <div className={`col-span-5 text-xs ${isAccessed ? 'text-slate-300' : 'text-slate-500'}`}>
                      {cell.addr}
                    </div>
                    <div className={`col-span-4 text-center ${isModified ? 'text-red-400 font-bold' : isAccessed ? 'text-blue-300 font-bold' : 'text-slate-400'}`}>
                      {cell.hex}
                    </div>
                    <div className="col-span-3 text-right text-xs truncate text-slate-500" title={cell.desc}>
                      {cell.desc}
                    </div>
                 </div>
               )
             })}
          </div>
          
          <div className="mt-6 text-sm text-slate-400 p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <h4 className="font-bold text-white mb-2 flex items-center gap-2">
              <span className="w-3 h-3 inline-block bg-blue-500 rounded-sm"></span> Memory Leak 
            </h4>
            <p className="mb-3">
              If an attacker passes `%x` or `%p`, `printf` assumes arguments were pushed to the stack and pops them to display. This leaks potentially sensitive internal memory (like the secret flag above).
            </p>
            
            <h4 className="font-bold text-white mb-2 flex items-center gap-2">
              <span className="w-3 h-3 inline-block bg-red-500 rounded-sm"></span> Arbitrary Write 
            </h4>
            <p>
              The `%n` format specifier is unique: it doesn't print anything. Instead, it writes the number of characters printed so far into the memory address supplied by the next argument. Attackers use this to overwrite memory (e.g., return addresses to achieve code execution).
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
