import { useState } from 'react'

export default function StackBufferOverflow() {
  const [inputStr, setInputStr] = useState('')
  
  const BUFFER_SIZE = 8
  const characters = inputStr.split('')
  
  // Layout representation:
  // 1. Buffer (8 chars)
  // 2. Saved EBP (4 bytes)
  // 3. Return Address (4 bytes)
  
  // Fill the layout
  const memoryCells = []
  
  // Buffer allocation
  for (let i = 0; i < BUFFER_SIZE; i++) {
    memoryCells.push({
      type: 'Buffer',
      address: `0x7FFFFFF${i}`,
      val: characters[i] || '00',
      isOverflow: false
    })
  }
  
  // Saved EBP
  for (let i = 0; i < 4; i++) {
    const charIndex = BUFFER_SIZE + i
    memoryCells.push({
      type: 'Saved EBP',
      address: `0x7FFFFFF${BUFFER_SIZE + i}`,
      val: characters[charIndex] || '00',
      isOverflow: charIndex < characters.length
    })
  }

  // Return Address
  const retAddr = ['00', '40', '00', '00'] // Default safe return address (hex-ish representation)
  let isRetAddrCorrupted = false

  for (let i = 0; i < 4; i++) {
    const charIndex = BUFFER_SIZE + 4 + i
    if (charIndex < characters.length) {
      retAddr[i] = characters[charIndex]
      isRetAddrCorrupted = true
    }
    memoryCells.push({
      type: 'Return Address',
      address: `0x7FFFFFFF${BUFFER_SIZE + 4 + i}`,
      val: retAddr[i],
      isOverflow: charIndex < characters.length
    })
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Stack Buffer Overflow</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Unsafe memory operations and overwriting the execution flow.
        </p>
      </header>

      <section className="bg-slate-900 rounded-xl shadow border border-slate-800 p-6 flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-4">
          <h2 className="text-xl font-bold text-white mb-4">Vulnerable Program</h2>
          <div className="bg-slate-800 p-4 rounded-md font-mono text-sm text-blue-300">
            <span className="text-purple-400">void</span> <span className="text-yellow-200">vulnerable_function</span>() {'{'}
            <br/>&nbsp;&nbsp;<span className="text-slate-400">// Allocating 8 bytes on stack</span>
            <br/>&nbsp;&nbsp;<span className="text-purple-400">char</span> buffer[<span className="text-orange-300">8</span>];
            <br/><br/>&nbsp;&nbsp;<span className="text-slate-400">// Unsafe function: performs no bounds checking</span>
            <br/>&nbsp;&nbsp;<span className="text-yellow-200">gets</span>(buffer); 
            <br/>{'}'}
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Input String to <code>gets()</code>:
            </label>
            <input 
              type="text" 
              maxLength={20}
              value={inputStr}
              onChange={(e) => setInputStr(e.target.value)}
              className="w-full font-mono text-lg px-4 py-3 bg-slate-950 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-red-500"
              placeholder="Enter text..."
            />
            <p className="text-slate-500 mt-2 text-sm text-right">
              {inputStr.length} / 20 bytes written
            </p>
          </div>
          
          {isRetAddrCorrupted && (
             <div className="bg-red-900/50 border border-red-500 p-4 rounded-md animate-pulse">
               <h3 className="text-red-400 font-bold mb-1">SEGMENTATION FAULT</h3>
               <p className="text-red-200 text-sm">Instruction pointer (EIP/RIP) corrupted! The program will try to execute memory at the controlled string.</p>
             </div>
          )}
        </div>

        <div className="flex-1">
          <h2 className="text-xl font-bold text-white mb-4 text-center">Stack Memory Layout</h2>
          
          <div className="flex flex-col max-w-[320px] mx-auto border border-slate-700 rounded-md overflow-hidden font-mono text-sm">
             <div className="bg-slate-800 grid grid-cols-4 px-2 py-2 text-slate-400 text-xs font-bold uppercase border-b border-slate-700">
               <div className="col-span-2">Address</div>
               <div className="text-center">Value</div>
               <div className="text-right">Region</div>
             </div>
             
             {memoryCells.map((cell, idx) => {
               // Determine styling based on region and overflow state
               let bgClass = ''
               let textClass = 'text-slate-300'
               
               if (cell.type === 'Buffer') {
                 bgClass = cell.val !== '00' ? 'bg-blue-900/30' : 'bg-slate-900'
                 textClass = cell.val !== '00' ? 'text-blue-300' : 'text-slate-600'
               } else if (cell.type === 'Saved EBP') {
                 bgClass = cell.isOverflow ? 'bg-orange-900/50' : 'bg-orange-900/20'
                 textClass = cell.isOverflow ? 'text-orange-200 font-bold' : 'text-orange-500/50'
               } else if (cell.type === 'Return Address') {
                 bgClass = cell.isOverflow ? 'bg-red-900/60' : 'bg-red-900/20'
                 textClass = cell.isOverflow ? 'text-red-200 font-bold' : 'text-red-500/50'
               }

               return (
                 <div key={idx} className={`grid grid-cols-4 px-2 py-1 border-b last:border-b-0 border-slate-800/50 items-center ${bgClass} transition-colors`}>
                    <div className="col-span-2 text-slate-500 text-xs">{cell.address}</div>
                    <div className={`text-center ${textClass}`}>
                      {cell.val === '00' ? '00' : `'${cell.val}'`}
                    </div>
                    {/* Render the region label on the first row of each section */}
                    {(idx === 0 || idx === BUFFER_SIZE || idx === BUFFER_SIZE + 4) ? (
                      <div className={`text-right text-xs font-bold tracking-wider ${
                        cell.type === 'Buffer' ? 'text-blue-500/80' : 
                        cell.type === 'Saved EBP' ? 'text-orange-500/80' : 
                        'text-red-500/80'
                      }`}>
                        {cell.type}
                      </div>
                    ) : (
                      <div className="text-right text-xs text-transparent">|</div>
                    )}
                 </div>
               )
             })}
          </div>
          
          <div className="text-center mt-4 text-xs text-slate-500">
             Stack grows downwards. Buffer pushes upwards towards higher addresses.
          </div>
        </div>
      </section>

      <section className="prose prose-blue max-w-none">
        <h3>How Buffer Overflows Work</h3>
        <p>
          A Stack Buffer Overflow occurs when a program writes more data to a buffer located on the continuous stack memory than what was originally allocated for it.
        </p>
        <p>
          Functions like <code>gets()</code> in C do not perform bounds checking; they simply read characters until they see a newline or EOF. When you input more than 8 bytes in the demo above, the string begins spilling over into adjacent memory slots.
        </p>

        <h3>Why it is Dangerous</h3>
        <p>
          In the function call stack, critical metadata is placed directly "above" the local variables. This includes:
        </p>
        <ul>
          <li><strong>Saved Frame Pointer (EBP/RBP)</strong>: Used to restore the caller's stack frame.</li>
          <li><strong>Return Address (EIP/RIP)</strong>: The exact memory address the CPU should jump to when the current function finishes its execution (<code>ret</code>).</li>
        </ul>
        <p>
          By overrunning the buffer, an attacker can overwrite the <strong>Return Address</strong>. Once the function completes, the CPU reads the corrupted address and blindly tries to execute whatever is located there. 
          If an attacker carefully crafts the overflow string, they can point the CPU back into the buffer itself, executing malicious code known as "shellcode" that they smuggled inside the input string.
        </p>
      </section>
    </div>
  )
}
