import { useState, useEffect, useRef } from 'react'
import * as d3 from 'd3'

export default function RainbowTable() {
  const [passwordLength, setPasswordLength] = useState(8)
  const [charsetSize, setCharsetSize] = useState(62) // Alphanumeric
  const [saltBits, setSaltBits] = useState(8)
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current) return

    // Calculate data points
    // Y = |Charset|^{Length} * 2^{SaltBits}
    // We plot Salt Bits on X axis (from 0 to targeted maximum e.g., 128)
    // To prevent JS number overflow, we use log10:
    // Log10(Y) = Length * Log10(Charset) + SaltBits * Log10(2)
    
    const data = []
    const baseLog = passwordLength * Math.log10(charsetSize)
    for (let i = 0; i <= 128; i += 8) {
      data.push({
        salt: i,
        logSize: baseLog + i * Math.log10(2),
      })
    }

    const currentLogSize = baseLog + saltBits * Math.log10(2)

    // D3 Setup
    const margin = { top: 20, right: 30, bottom: 40, left: 70 }
    const width = 600 - margin.left - margin.right
    const height = 300 - margin.top - margin.bottom

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove() // clear previous

    const g = svg
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`)

    // Scales
    const x = d3.scaleLinear()
      .domain([0, 128])
      .range([0, width])

    const y = d3.scaleLinear()
      .domain([0, Math.max(100, d3.max(data, d => d.logSize) || 100)])
      .range([height, 0])

    const line = d3.line<{salt: number, logSize: number}>()
      .x(d => x(d.salt))
      .y(d => y(d.logSize))
      .curve(d3.curveMonotoneX)

    // Axes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(10))
      .append("text")
      .attr("x", width / 2)
      .attr("y", 35)
      .attr("fill", "currentColor")
      .style("text-anchor", "middle")
      .text("Salt Size (bits)")

    g.append("g")
      .call(d3.axisLeft(y).ticks(5))
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", -50)
      .attr("x", -height / 2)
      .attr("fill", "currentColor")
      .style("text-anchor", "middle")
      .text("Log10(Table Size)")

    // Line
    g.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2)
      .attr("d", line)

    // Current point
    g.append("circle")
      .attr("cx", x(saltBits))
      .attr("cy", y(currentLogSize))
      .attr("r", 6)
      .attr("fill", "#ef4444")
      .attr("stroke", "white")
      .attr("stroke-width", 2)
      
    // Reference line for current point
    g.append("line")
      .attr("x1", x(saltBits))
      .attr("y1", height)
      .attr("x2", x(saltBits))
      .attr("y2", y(currentLogSize))
      .attr("stroke", "#ef4444")
      .attr("stroke-dasharray", "4,4")

  }, [passwordLength, charsetSize, saltBits])

  // Calculate stats for UI
  const totalLog10 = passwordLength * Math.log10(charsetSize) + saltBits * Math.log10(2)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Password Salting & Rainbow Tables</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Rainbow tables trade compute time for memory. See how adding salt explodes the required memory.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white rounded-xl shadow border p-6 lg:col-span-1 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password Length: {passwordLength}
            </label>
            <input 
              type="range" min="4" max="16" value={passwordLength}
              onChange={(e) => setPasswordLength(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Charset Size: {charsetSize}
            </label>
            <select 
              value={charsetSize} 
              onChange={(e) => setCharsetSize(Number(e.target.value))}
              className="w-full border rounded p-2 bg-white"
            >
              <option value={10}>Numeric (10)</option>
              <option value={26}>Lowercase (26)</option>
              <option value={62}>Alphanumeric (62)</option>
              <option value={94}>Alphanumeric + Symbols (94)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Salt Size (bits): {saltBits}
            </label>
            <input 
              type="range" min="0" max="128" step="8" value={saltBits}
              onChange={(e) => setSaltBits(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="p-4 bg-red-50 text-red-900 rounded-lg border border-red-100">
            <h3 className="font-bold text-red-800">Current Table Size</h3>
            <div className="text-2xl font-mono mt-1">10^{Math.round(totalLog10)} rows</div>
            <p className="text-xs mt-2 opacity-80">
              Without salt (0 bits), the table size would be 10^{Math.round(passwordLength * Math.log10(charsetSize))} rows.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow border p-6 lg:col-span-2 flex flex-col justify-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">Rainbow Table Size Growth</h2>
          <svg ref={svgRef} className="w-full text-gray-700 font-sans"></svg>
        </section>
      </div>

      <section className="prose prose-blue max-w-none">
        <h3>Defeating Precomputation Attacks</h3>
        <p>
          A rainbow table contains precomputed hashes for a vast number of passwords, trading compute time for memory.
          To attack a standard hash, the attacker generates a table of size <code>|Charset|^Length</code>.
        </p>
        <p>
          <strong>Salting</strong> solves this by appending random data (a "salt") to each password before hashing. 
          To use a rainbow table against salted hashes, the attacker must precompute tables for <em>every possible salt</em>.
          Even an 8-bit salt (256 possibilities) multiplies the required space by 256. A 128-bit salt multiplies the space by <code>2^128</code>,
          making precomputation mathematically and physically impossible.
        </p>
      </section>
    </div>
  )
}
