import React, { useState, useEffect } from 'react';
import { useApp } from '../App';
import { ShieldAlert, Plus, Power, UserPlus, Database, Loader2 } from 'lucide-react';
import { ethers } from 'ethers';
import confetti from 'canvas-confetti';

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const VotingAbi = [
  "function candidatesCount() public view returns (uint)",
  "function votingOpen() public view returns (bool)",
  "function toggleVoting() public",
  "function addCandidate(string memory name, string memory party) public",
  "function registerVoterWithHash(address voter, bytes32 credentialHash) public"
];

export default function Admin() {
  const { token, showToast } = useApp();
  
  // Contract status
  const [votingOpen, setVotingOpen] = useState(true);
  const [candidatesCount, setCandidatesCount] = useState(3);
  const [walletConnected, setWalletConnected] = useState(false);
  const [adminAddress, setAdminAddress] = useState('');

  // Form states
  const [candName, setCandName] = useState('');
  const [candParty, setCandParty] = useState('');
  
  const [voterAddress, setVoterAddress] = useState('');
  const [voterId, setVoterId] = useState('');
  const [voterSecret, setVoterSecret] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    checkContractStatus();
  }, []);

  const checkContractStatus = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const code = await provider.getCode(CONTRACT_ADDRESS);
        if (code !== '0x') {
          const contract = new ethers.Contract(CONTRACT_ADDRESS, VotingAbi, provider);
          const isOpen = await contract.votingOpen();
          const count = await contract.candidatesCount();
          setVotingOpen(isOpen);
          setCandidatesCount(Number(count));
          
          const accounts = await provider.send("eth_accounts", []);
          if (accounts.length > 0) {
            setAdminAddress(accounts[0]);
            setWalletConnected(true);
          }
        }
      } catch (err) {
        console.error('Error connecting to contract:', err);
      }
    } else {
      // Simulation mode state load
      const savedVotingOpen = localStorage.getItem('sim_voting_open');
      if (savedVotingOpen !== null) {
        setVotingOpen(savedVotingOpen === 'true');
      }
      const simCandidates = JSON.parse(localStorage.getItem('sim_candidates') || '[]');
      setCandidatesCount(3 + simCandidates.length);
    }
  };

  const connectAdminWallet = async () => {
    setErrorMsg('');
    if (typeof window.ethereum === 'undefined') {
      // Fallback: Generate simulation admin wallet
      const mockAdminAddr = "0x" + Math.random().toString(16).substring(2, 42);
      setAdminAddress(mockAdminAddr);
      setWalletConnected(true);
      if (showToast) {
        showToast('Demo Admin Wallet Linked! Running in simulated contract mode.', 'info');
      }
      checkContractStatus();
      return;
    }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAdminAddress(accounts[0]);
      setWalletConnected(true);
      checkContractStatus();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleToggleVoting = async () => {
    if (!walletConnected) return connectAdminWallet();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    if (typeof window.ethereum === 'undefined') {
      setTimeout(() => {
        const newState = !votingOpen;
        setVotingOpen(newState);
        localStorage.setItem('sim_voting_open', String(newState));
        setSuccessMsg(`Voting has been toggled to ${newState ? 'OPEN' : 'CLOSED'} (Simulated Transaction).`);
        if (showToast) {
          showToast(`Voting toggled to ${newState ? 'OPEN' : 'CLOSED'} (Simulated)`, 'success');
        }
        confetti({ particleCount: 40 });
        setLoading(false);
      }, 800);
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, VotingAbi, signer);
      
      const tx = await contract.toggleVoting();
      await tx.wait();
      
      const newState = await contract.votingOpen();
      setVotingOpen(newState);
      setSuccessMsg(`Voting has been toggled to ${newState ? 'OPEN' : 'CLOSED'} on-chain.`);
      confetti({ particleCount: 40 });
    } catch (err) {
      setErrorMsg(err.reason || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!candName || !candParty) return;
    if (!walletConnected) return connectAdminWallet();
    
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    if (typeof window.ethereum === 'undefined') {
      setTimeout(() => {
        const simCandidates = JSON.parse(localStorage.getItem('sim_candidates') || '[]');
        const nextId = simCandidates.length > 0 ? Math.max(...simCandidates.map(c => c.id)) + 1 : 4;
        const logos = ["🔵", "🟠", "🟢", "🟡", "🟣", "🔴"];
        const nextLogo = logos[nextId % logos.length];
        
        simulatedAddCandidateLocal(nextId, candName, candParty, nextLogo);
        
        setSuccessMsg(`Candidate "${candName}" (${candParty}) added successfully (Simulated Transaction).`);
        if (showToast) {
          showToast(`Candidate registered (Simulated)`, 'success');
        }
        setCandName('');
        setCandParty('');
        confetti({ particleCount: 50, spread: 60 });
        setLoading(false);
      }, 800);
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, VotingAbi, signer);
      
      const tx = await contract.addCandidate(candName, candParty);
      await tx.wait();
      
      const count = await contract.candidatesCount();
      setCandidatesCount(Number(count));
      setSuccessMsg(`Candidate "${candName}" (${candParty}) added successfully on-chain.`);
      setCandName('');
      setCandParty('');
      confetti({ particleCount: 50, spread: 60 });
    } catch (err) {
      setErrorMsg(err.reason || err.message);
    } finally {
      setLoading(false);
    }
  };

  const simulatedAddCandidateLocal = (id, name, party, logo) => {
    const simCandidates = JSON.parse(localStorage.getItem('sim_candidates') || '[]');
    simCandidates.push({ id, name, party, logo });
    localStorage.setItem('sim_candidates', JSON.stringify(simCandidates));
    setCandidatesCount(3 + simCandidates.length);
  };

  const handleRegisterVoterHash = async (e) => {
    e.preventDefault();
    if (!voterAddress || !voterId || !voterSecret) return;
    if (!walletConnected) return connectAdminWallet();

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    if (typeof window.ethereum === 'undefined') {
      setTimeout(() => {
        const simulatedHashes = JSON.parse(localStorage.getItem('sim_hashes') || '{}');
        const credentialsString = `${voterId.trim()}:${voterSecret.trim()}`;
        const hash = ethers.solidityPackedKeccak256(["string"], [credentialsString]);
        simulatedHashes[voterAddress.toLowerCase()] = hash;
        localStorage.setItem('sim_hashes', JSON.stringify(simulatedHashes));
        
        setSuccessMsg(`Voter address ${voterAddress} successfully registered with credential hash (Simulated).`);
        if (showToast) {
          showToast(`Voter registered (Simulated)`, 'success');
        }
        setVoterAddress('');
        setVoterId('');
        setVoterSecret('');
        confetti({ particleCount: 50 });
        setLoading(false);
      }, 800);
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, VotingAbi, signer);
      
      const credentialsString = `${voterId.trim()}:${voterSecret.trim()}`;
      const hash = ethers.solidityPackedKeccak256(["string"], [credentialsString]);

      const tx = await contract.registerVoterWithHash(voterAddress, hash);
      await tx.wait();

      setSuccessMsg(`Voter address ${voterAddress} successfully registered with credential hash.`);
      setVoterAddress('');
      setVoterId('');
      setVoterSecret('');
      confetti({ particleCount: 50 });
    } catch (err) {
      setErrorMsg(err.reason || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <ShieldAlert size={32} style={{ color: '#ff7b72' }} />
        <div>
          <h1>System Admin Control Panel</h1>
          <p>Supervise contracts state parameters, candidates registers, and voters hashes logs.</p>
        </div>
      </div>

      {successMsg && (
        <div style={{ background: 'rgba(63,185,80,0.1)', border: '1px solid var(--success)', color: '#3fb950', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ background: 'rgba(248,81,73,0.1)', border: '1px solid var(--danger)', color: '#ff7b72', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>
          {errorMsg}
        </div>
      )}

      {/* Admin Wallet Status */}
      <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h4 style={{ fontSize: '16px', fontWeight: 600 }}>Decentralized Ledger Connection</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px' }}>
            {walletConnected ? `Connected: ${adminAddress}` : 'MetaMask not linked. Link deployer wallet address to make calls.'}
          </p>
        </div>
        <button onClick={connectAdminWallet} className="btn btn-secondary">
          {walletConnected ? 'Wallet Linked' : 'Link MetaMask'}
        </button>
      </div>

      {/* Grid: Actions */}
      <div className="dashboard-grid">
        
        {/* Toggle Voting Status */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Power size={18} />
            <span>Open/Close Election Polls</span>
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: '1.5' }}>
            Submit an on-chain state change transaction to open or suspend active voting actions.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: 'auto' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Current Status</span>
              <span className={`badge ${votingOpen ? 'badge-live' : 'badge-admin'}`} style={{ marginTop: '4px', alignSelf: 'flex-start' }}>
                {votingOpen ? 'LIVE' : 'CLOSED'}
              </span>
            </div>
            <button onClick={handleToggleVoting} className="btn btn-primary" disabled={loading} style={{ marginLeft: 'auto' }}>
              {loading ? <Loader2 className="spinner" size={16} /> : 'Toggle State'}
            </button>
          </div>
        </div>

        {/* Add Candidate Form */}
        <form onSubmit={handleAddCandidate} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={18} />
            <span>Add Election Candidate</span>
          </h3>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Candidate Name</label>
            <input type="text" value={candName} onChange={e => setCandName(e.target.value)} className="form-input" placeholder="e.g. Rahul Nair" required />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Party Affiliation</label>
            <input type="text" value={candParty} onChange={e => setCandParty(e.target.value)} className="form-input" placeholder="e.g. Green Future Alliance (GFA)" required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: 'auto' }} disabled={loading}>
            {loading ? <Loader2 className="spinner" size={16} /> : 'Broadcast Candidate'}
          </button>
        </form>

        {/* Register On-chain Voter Hash */}
        <form onSubmit={handleRegisterVoterHash} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={18} />
            <span>Register Voter on-chain</span>
          </h3>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Voter Wallet Address</label>
            <input type="text" value={voterAddress} onChange={e => setVoterAddress(e.target.value)} className="form-input" placeholder="0x..." required />
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Voter ID</label>
              <input type="text" value={voterId} onChange={e => setVoterId(e.target.value)} className="form-input" placeholder="VTR-..." required />
            </div>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Secret Key</label>
              <input type="text" value={voterSecret} onChange={e => setVoterSecret(e.target.value)} className="form-input" placeholder="SK-..." required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: 'auto' }} disabled={loading}>
            {loading ? <Loader2 className="spinner" size={16} /> : 'Register Voter Hash'}
          </button>
        </form>

      </div>
    </div>
  );
}
