# VoteSecure

A premium, full-stack unified **Decentralized Voting System** (blockchain-based) built with React, Node.js/Express, MongoDB, and Ethereum Solidity contracts.

---

## Features

### 1. Decentralized Voting
- **Ethereum Solidity Contracts**: On-chain counting, registration, and double-voting blocks.
- **Hashed Verification**: Voter credentials (`Voter ID` + `Secret Key`) are hashed (`keccak256`) and verified on-chain.
- **MetaMask Web3 Flow**: Signs transactions and signature login verification directly using your browser extension wallet.
- **Polling Analytics**: High-fidelity pre-election polls utilizing Chart.js with live noise simulation and image exporting.
- **GDPR Backup Archive**: Download a full JSON data dump of your profile and registered details.

---

## Tech Stack
- **Frontend**: Vite + React, Vanilla CSS3 (Glassmorphism, custom dark theme), Chart.js (via React-Chartjs-2)
- **Blockchain**: Solidity Smart Contracts, Hardhat Development Suite, Ethers.js v6
- **Backend**: Node.js + Express.js
- **Database**: MongoDB (Mongoose schemas) with a file-based fallback database (`/backend/data/*.json`) when offline.
- **Encryption**: AES-256-CBC encryption for local storage of voter Secret Keys.

---

## Project Structure
```
/project-root
  /frontend              → Vite + React UI app
    /src/pages           → Landing, Login, Profile, Voting, Candidates, Polls, History, Admin
    /src/components      → Navbar, Sidebar, sub-layout panels
    /src/index.css       → custom theme & glassmorphic styling
  /smart-contracts       → Solidity source code, compile rules, & tests
    /contracts/Voting.sol
    /contracts/VoterRegistry.sol
    /test/Voting.test.js
  /backend               → Express API Node server
    /models/User.js
    /routes              → auth.js, user.js
    /utils/crypto.js     → AES-256 encryption helper
    /utils/mockDb.js     → JSON file-based database helper
  /scripts
    /deploy.js           → Hardhat compilation & deploy script
```

---

## Setup & Running Guide

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ & npm
- [MetaMask Wallet Extension](https://metamask.io/) installed in your browser.

---

### Step 1: Install Dependencies
Run the unified installer at the project root to load dependencies for all sub-folders:
```bash
npm run install-all
```

---

### Step 2: Compile & Test Smart Contracts
Navigate to the `smart-contracts` folder to run compilation and verification tests:
```bash
cd smart-contracts
npx hardhat compile
npx hardhat test
cd ..
```

---

### Step 3: Run Local Blockchain Node (Optional)
To test authentic transactions on-chain:
1. Start a local Hardhat node:
   ```bash
   npm run node-local
   ```
2. Open MetaMask, select "Add Network" ➔ "Add network manually", and enter:
   - **Network Name**: Hardhat Local
   - **RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `1337` (or `31337`)
   - **Currency Symbol**: ETH
3. Import one of the private keys displayed in the terminal logs into MetaMask to fund your testing wallet with test ETH.

---

### Step 4: Deploy Smart Contracts Locally
In a new terminal window, deploy the compiled contracts to your local node:
```bash
npm run deploy-local
```
Copy the printed `Voting deployed to: 0x...` contract address into `frontend/src/pages/Voting.jsx` and `frontend/src/pages/Admin.jsx` if it differs from the default.

---

### Step 5: Launch Backend & Frontend Concurrently
Start both the Express API server and the Vite dev server concurrently from the root directory:
```bash
npm run dev
```
- **Frontend App**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`

---

## Demo Credentials
Log in instantly using the pre-populated buttons on the login screen, or input:

| Account Type | Email | Password | Pre-loaded Details |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@votesecure.io` | `VoteSecure@2025` | Role: ADMIN, access `/admin` |
| **Voter 1** | `alice@voter.io` | `Alice#2025` | Role: VOTER, Voter ID & Secret Key generated |
| **Voter 2** | `bob@voter.io` | `Bob#2025` | Role: VOTER, Voter ID & Secret Key generated |
