# InfoSec-Sim: The Cybersecurity Architecture Wiki

Welcome to the **InfoSec-Sim Wiki**. This document serves as a comprehensive, technical companion to the interactive simulations built into the application. It breaks down the mathematical, architectural, and systemic logic behind every cryptographic and security concept covered in this curriculum.

---

## Phase 2: Cryptography & Fundamentals

### Module 1: The Hash Avalanche Effect
**Concept**: Cryptographic Diffusion & Non-linearity  
**Logic**: A core property of any secure cryptographic hash function (like SHA-256) is the **Avalanche Effect**. Mathematically, flipping a single bit in the input message should trigger a 50% probability of a flip for every single bit in the resulting hash output. This ensures that inputs that are extremely similar (e.g., "Hello" vs "hello") produce drastically different, completely uncorrelated digests. It guarantees **pre-image resistance** by removing any predictable linearity between the plaintext and the ciphertext.

### Module 2: Password Salting & Rainbow Tables
**Concept**: Time-Memory Trade-offs in Cryptanalysis  
**Logic**: A **Rainbow Table** is a massive, precomputed table for reversing cryptographic hash functions, usually for cracking password hashes. It relies on a "Time-Memory Trade-off", drastically reducing the CPU *time* needed to crack a password by utilizing highly optimized *memory* lookups of hash chains. 
*   **The Mitigation**: Salting. A cryptographic "salt" is a random string of data strictly appended to a password before hashing: `Hash(Password + Salt)`. Because the salt is unique and random for every user, it forces an attacker to recalculate the entire rainbow table specifically for that one salt, entirely neutralizing the mathematical efficiency of precomputation.

### Module 3: HMAC (Hash-based Message Authentication Code)
**Concept**: Message Integrity & Authenticity  
**Logic**: Standard hashes prove integrity, but not authenticity (anyone can re-hash modified data). Appending a secret key `Hash(Key + Message)` is vulnerable to **Length Extension Attacks**, where an attacker can append malicious data to the end of a message without knowing the secret key. 
*   **The HMAC Protocol**: Solves this by utilizing two nested hash passes and padding.
    $$HMAC(K, M) = H((K \oplus opad) \parallel H((K \oplus ipad) \parallel M))$$
    By XORing the key with an inner pad (`ipad`) and an outer pad (`opad`), HMAC guarantees that mathematical state cannot be extended or maliciously manipulated.

### Module 4: Digital Signatures
**Concept**: Non-repudiation & Identity  
**Logic**: Digital signatures invert the standard asymmetric encryption paradigm. Instead of using a *Public Key* to encrypt a secret message to someone, you use your *Private Key* to encrypt a mathematical proof (the hash) of your message. 
1. Sender hashes the document.
2. Sender encrypts the hash using their Private Key.
3. Receiver decrypts the signature using the Sender's Public Key to reveal the original hash.
4. Receiver hashes the document themselves and compares the two hashes. If they match, authenticity and non-repudiation are cryptographically guaranteed.

### Module 5: Classical Ciphers (Caesar Cipher)
**Concept**: Monoalphabetic Substitution  
**Logic**: The Caesar cipher is a simple substitution cipher where each letter in the plaintext is shifted down the alphabet. 
*   **Mathematics**: $$E_n(x) = (x + n) \pmod{26}$$
*   **Vulnerability**: Since the mapping is 1-to-1, it retains the statistical distribution of the original language. An attacker can break the cipher instantly using **Frequency Analysis**—mapping the most frequently occurring ciphertext characters to the most frequent letters in the English language (E, T, A, O, I, N).

### Module 6: Diffie-Hellman Key Exchange
**Concept**: Secure Key Distribution over Insecure Channels  
**Logic**: DHKE solves the problem of sharing a secret key over a monitored network without physically meeting. It relies on the **Discrete Logarithm Problem**—raising a number to a large power modulo a prime is computationally easy, but reversing the process (finding the exponent) is practically impossible.
1. Alice and Bob agree on a prime $p$ and a base $g$.
2. Alice computes $A = g^a \pmod{p}$, Bob computes $B = g^b \pmod{p}$.
3. They exchange $A$ and $B$ publicly.
4. Alice computes Shared Secret: $S = B^a \pmod{p}$.
5. Bob computes Shared Secret: $S = A^b \pmod{p}$.
Both arrive at the same $S$ because $(g^b)^a = (g^a)^b \pmod{p}$.

### Module 7: DES Key Schedule
**Concept**: Bitwise Permutations & Subkeys  
**Logic**: The Data Encryption Standard (DES) utilizes a complex key schedule to derive 16 unique 48-bit subkeys from a master 64-bit key structure.
*   **PC-1 (Permuted Choice 1)**: Strips out 8 parity bits (used historically for hardware error checking), reducing the cryptographic strength to 56 bits. It then mathematically permutes (scrambles) these 56 bits.
*   **PC-2**: In subsequent rounds, the 56 bits are split, circularly shifted left, and compressed down to 48 bits for XORing with the Feistel network's expanded block.

### Module 8: AES SubBytes (S-Box)
**Concept**: Cryptographic Non-linearity in Galois Fields  
**Logic**: The Advanced Encryption Standard (AES) relies on the `SubBytes` step to introduce **non-linearity**. Without it, AES could be mapped as a giant system of linear equations and solved algebraically.
*   **The Math**: Every byte is uniquely mapped to a new byte. The mapping is calculated by finding the multiplicative inverse in the finite field $GF(2^8)$, followed by a specific affine transformation. This mathematical rigor guarantees maximum resistance to differential and linear cryptanalysis.

### Module 9: RSA Public Key Encryption
**Concept**: Prime Factorization & Asymmetric Cryptography  
**Logic**: RSA's security relies entirely on the immense computational difficulty of factoring the product of two vastly large prime numbers ($p$ and $q$). 
*   **Generation**: Modulus $n = p \times q$. Euler’s Totient $\phi(n) = (p-1)(q-1)$. Public exponent $e$ is chosen. Private exponent $d$ is derived such that $d \times e \equiv 1 \pmod{\phi(n)}$.
*   **Encryption**: $C \equiv M^e \pmod{n}$
*   **Decryption**: $M \equiv C^d \pmod{n}$ 
Because of Euler's Theorem, applying the private key exponent $d$ magically strips away the encryption to reveal the original message $M$.

---

## Phase 3: Systems Security & Malware

### Module 10: Stack Buffer Overflow
**Concept**: Memory Corruption & Control Flow Hijacking  
**Logic**: Programs execute by stacking function calls in memory. The "Call Stack" places local variables (buffers) directly adjacent to highly privileged metadata, specifically the **Return Address (EIP/RIP)**. 
When an unsafe function (like `gets()` or `strcpy()`) writes more data into a fixed-size buffer than it can hold, the memory overflows upwards. A carefully crafted input string can overwrite the adjacent Return Address. Once the program completes its execution, the CPU blindly jumps to the corrupted Return Address, executing whatever payload (Shellcode) the attacker provided.

### Module 11: Format-String Vulnerability *[Upcoming]*
**Concept**: C-String Exploitation & Memory Leakage  
**Logic**: Exploitation of functions like `printf()` when user-input is passed directly into the format string argument without sanitization. Attackers can pass `%x`, `%p`, or `%n` tokens to leak exact stack memory values or arbitrarily write to memory locations.

### Module 12: Ransomware Attack (WannaCry) *[Upcoming]*
**Concept**: Cryptovirology & Network Propagation  
**Logic**: Visual timeline of how ransomware infects a host, utilizes Operating System-level exploits (like EternalBlue/SMBv1) to propagate laterally across a network as a worm, and performs hybrid cryptographic sweeps (Random AES key per file, locked by an embedded RSA Public Key) to extort the victim.

---

## Phase 4: Web & AI Security *[Upcoming]*

### Module 13: SOP & CSRF
**Concept**: Same-Origin Policy & Cross-Site Request Forgery.

### Module 14: XSS & SQL Injection
**Concept**: Cross-Site Scripting (Reflected, Stored, DOM-based) and Database Query escapes.

### Module 15: Federated Learning
**Concept**: Distributed Machine Learning and Privacy-Preserving analytics.

### Module 16: Adversarial Machine Learning
**Concept**: Fast Gradient Sign Method (FGSM) and Input space perturbations affecting classifier models.
