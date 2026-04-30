import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/layout/Layout'

const HashAvalanche = lazy(() => import('./modules/HashAvalanche'))
const RainbowTable = lazy(() => import('./modules/RainbowTable'))
const HMAC = lazy(() => import('./modules/HMAC'))
const DigitalSignatures = lazy(() => import('./modules/DigitalSignatures'))
const ClassicalCiphers = lazy(() => import('./modules/ClassicalCiphers'))
const DiffieHellman = lazy(() => import('./modules/DiffieHellman'))
const DES = lazy(() => import('./modules/DES'))
const AES_SubBytes = lazy(() => import('./modules/AES_SubBytes'))
const RSA = lazy(() => import('./modules/RSA'))
const StackBufferOverflow = lazy(() => import('./modules/StackBufferOverflow'))
const FormatString = lazy(() => import('./modules/FormatString'))
const RansomwareAttack = lazy(() => import('./modules/RansomwareAttack'))
const CSRFSimulation = lazy(() => import('./modules/CSRFSimulation'))
const XssSqliSandbox = lazy(() => import('./modules/XssSqliSandbox'))
const FederatedLearning = lazy(() => import('./modules/FederatedLearning'))
const AdversarialML = lazy(() => import('./modules/AdversarialML'))

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<div className="p-8 text-center">Loading module...</div>}>
          <Routes>
            <Route path="/" element={<Navigate to="/hash-avalanche" replace />} />
            <Route path="/hash-avalanche" element={<HashAvalanche />} />
            <Route path="/rainbow-tables" element={<RainbowTable />} />
            <Route path="/hmac" element={<HMAC />} />
            <Route path="/digital-signatures" element={<DigitalSignatures />} />
            <Route path="/classical-ciphers" element={<ClassicalCiphers />} />
            <Route path="/diffie-hellman" element={<DiffieHellman />} />
            <Route path="/des-key-schedule" element={<DES />} />
            <Route path="/aes-subbytes" element={<AES_SubBytes />} />
            <Route path="/rsa-encryption" element={<RSA />} />
            <Route path="/stack-buffer-overflow" element={<StackBufferOverflow />} />
            <Route path="/format-string" element={<FormatString />} />
            <Route path="/ransomware-attack" element={<RansomwareAttack />} />
            <Route path="/csrf-simulation" element={<CSRFSimulation />} />
            <Route path="/xss-sqli-sandbox" element={<XssSqliSandbox />} />
            <Route path="/federated-learning" element={<FederatedLearning />} />
            <Route path="/adversarial-ml" element={<AdversarialML />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  )
}

export default App
