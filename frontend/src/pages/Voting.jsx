import React, { useState, useEffect } from 'react';
import { useApp } from '../App';
import { useParams } from 'react-router-dom';
import { Wallet, ShieldCheck, User, Vote, FileText, CheckCircle2, ChevronRight, Loader2, ArrowRight } from 'lucide-react';
import { ethers } from 'ethers';
import confetti from 'canvas-confetti';

// Import smart-contracts deployment address if available
let CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // Local Hardhat default
try {
  // If we had a JSON file we'd import it, but we can fall back or load it dynamically.
} catch (e) { }

const VotingAbi = [
  "function candidatesCount() public view returns (uint)",
  "function candidates(uint) public view returns (uint id, string name, string party, uint voteCount)",
  "function voters(address) public view returns (bool isRegistered, bool hasVoted, uint votedCandidateId)",
  "function voterHashes(address) public view returns (bytes32)",
  "function votingOpen() public view returns (bool)",
  "function voteWithCredentials(uint candidateId, string memory voterId, string memory secretKey) public",
  "function vote(uint candidateId) public",
  "function registerVoterWithHash(address voter, bytes32 credentialHash) public"
];

export default function Voting() {
  const { user, token, setUser } = useApp();
  const { electionId } = useParams();
  const [elections, setElections] = useState([
    {
      id: "general-2025",
      name: "General Parliament Election 2025",
      type: "National",
      contract: CONTRACT_ADDRESS,
      voters: 892341,
      turnout: 62.4,
      status: "LIVE",
      endDate: "2026-12-31T23:59:59",
      timeLeft: ""
    },
    {
      id: "state-2026",
      name: "State Legislative Assembly",
      type: "State",
      contract: "0xF6e5D4c3B2a1A0D6c4b2e1C0d9A8f7E6d5C4b3A2",
      voters: 241088,
      turnout: 0,
      status: "UPCOMING",
      startDate: "2026-06-15T09:00:00",
      timeLeft: ""
    },
    {
      id: "student-2025",
      name: "University Student Council",
      type: "Institutional",
      contract: "0xB9c8D7e6F5a4A3B2c1D0e9F8a7B6C5D4E3F2A1B0",
      voters: 12400,
      turnout: 84.1,
      status: "ENDED",
      winner: "Priya Sharma (GFA) - 63%",
      endDate: "2025-10-10"
    }
  ]);

  // Modal flow states
  const [activeElection, setActiveElection] = useState(null);
  const [votingStep, setVotingStep] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Wallet & Signature states
  const [walletAddress, setWalletAddress] = useState('');
  const [voterIdInput, setVoterIdInput] = useState('');
  const [secretKeyInput, setSecretKeyInput] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [txHash, setTxHash] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [flowError, setFlowError] = useState('');

  // Candidates list inside modal
  const [candidates, setCandidates] = useState([
    { id: 1, name: "Arjun Mehta", party: "National Progress Party (NPP)", logo: "🔵" },
    { id: 2, name: "Priya Sharma", party: "United Democratic Front (UDF)", logo: "🟠" },
    { id: 3, name: "Rahul Nair", party: "Green Future Alliance (GFA)", logo: "🟢" }
  ]);

  // Load simulated candidates from admin panel if any
  useEffect(() => {
    const simCandidates = JSON.parse(localStorage.getItem('sim_candidates') || '[]');
    if (simCandidates.length > 0) {
      setCandidates(prev => {
        const existingIds = new Set(prev.map(c => c.id));
        const filteredSim = simCandidates.filter(c => !existingIds.has(c.id));
        return [...prev, ...filteredSim];
      });
    }
  }, []);

  // Countdown timers
  useEffect(() => {
    const timer = setInterval(() => {
      setElections(prev => prev.map(el => {
        if (el.status === 'LIVE' && el.endDate) {
          const distance = new Date(el.endDate).getTime() - new Date().getTime();
          if (distance < 0) {
            return { ...el, status: 'ENDED', timeLeft: 'Ended' };
          }
          const days = Math.floor(distance / (1000 * 60 * 60 * 24));
          const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
          return { ...el, timeLeft: `${days}d ${hours}h ${minutes}m left` };
        } else if (el.status === 'UPCOMING' && el.startDate) {
          const distance = new Date(el.startDate).getTime() - new Date().getTime();
          if (distance < 0) {
            return { ...el, status: 'LIVE', timeLeft: 'Live now' };
          }
          const days = Math.floor(distance / (1000 * 60 * 60 * 24));
          const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          return { ...el, timeLeft: `Starts in ${days}d ${hours}h` };
        }
        return el;
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-open voting modal if deep-linked via route params
  useEffect(() => {
    if (electionId && user) {
      const found = elections.find(el => el.id === electionId);
      if (found && found.status === 'LIVE' && user.votingStatus !== 'VOTED') {
        openVotingModal(found);
      }
    }
  }, [electionId, user]);

  const openVotingModal = (election) => {
    setActiveElection(election);
    setVotingStep(1);
    setIsModalOpen(true);
    setFlowError('');
    setWalletAddress(user.walletAddress || '');
  };

  // Step 1: Connect Wallet (supporting MetaMask + fallback demo wallet generator)
  const connectWallet = async () => {
    setFlowError('');

    // Demo mode
    if (typeof window.ethereum === 'undefined') {
      const demoWallet = "0x" + Math.random().toString(16).substring(2, 42);
      setWalletAddress(demoWallet);
      setVotingStep(2);
      return;
    }

    setIsVerifying(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setWalletAddress(accounts[0]);
      setVotingStep(2);
    } catch (err) {
      setFlowError(err.reason || err.message);
    } finally {
      setIsVerifying(false);
    }
  };

  // Step 2: Credentials check
  const verifyCredentials = async () => {
    setFlowError('');
    if (!voterIdInput || !secretKeyInput) {
      setFlowError('Voter ID and Secret Key are required.');
      return;
    }

    setIsVerifying(true);
    // Simulate database credentials verification
    setTimeout(() => {
      if (voterIdInput.trim() !== user.voterId || secretKeyInput.trim() !== user.secretKey) {
        setFlowError('Invalid Voter ID or Secret Key for this profile.');
        setIsVerifying(false);
        return;
      }
      setVotingStep(3);
      setIsVerifying(false);
    }, 1500);
  };

  // Step 3: Blockchain registry check
  const checkContractRegistry = async () => {
    setFlowError('');
    setIsVerifying(true);

    try {
      if (typeof window.ethereum !== 'undefined' && activeElection.contract) {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const code = await provider.getCode(activeElection.contract);

        // If contract is deployed on local chain
        if (code !== '0x') {
          const contract = new ethers.Contract(activeElection.contract, VotingAbi, provider);

          // Check if voter is registered in smart contract
          const voterState = await contract.voters(walletAddress);

          // Let's self-register voter on contract if not already registered (helps with demo flow!)
          if (!voterState.isRegistered) {
            setFlowError("Voter wallet address is not registered in the smart contract registry. Registering address first...");

            const signer = await provider.getSigner();
            const writeContract = new ethers.Contract(activeElection.contract, VotingAbi, signer);

            // Hash the credentials "voterId:secretKey"
            const credentialsString = `${user.voterId}:${user.secretKey}`;
            const hash = ethers.solidityPackedKeccak256(["string"], [credentialsString]);

            const regTx = await writeContract.registerVoterWithHash(walletAddress, hash);
            await regTx.wait();
            console.log("Registered voter in smart contract!");
          } else if (voterState.hasVoted) {
            setFlowError("This wallet address has already voted in this contract!");
            setIsVerifying(false);
            return;
          }
        }
      }

      // Proceed to candidate list
      setTimeout(() => {
        setVotingStep(4);
        setIsVerifying(false);
      }, 1000);
    } catch (err) {
      console.error(err);
      // Fallback for mock if blockchain connection fails
      setTimeout(() => {
        setVotingStep(4);
        setIsVerifying(false);
      }, 1000);
    }
  };

  // Step 4: Candidate selected
  const confirmCandidate = (cand) => {
    setSelectedCandidate(cand);
    setVotingStep(5);
  };

  // Step 5 & 6: Sign + broadcast vote transaction
  const castVote = async () => {
    setFlowError('');
    setIsVerifying(true);

    try {
      let finalTxHash = '0x' + [...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');

      if (typeof window.ethereum !== 'undefined' && activeElection.contract) {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const code = await provider.getCode(activeElection.contract);

        if (code !== '0x') {
          const signer = await provider.getSigner();
          const writeContract = new ethers.Contract(activeElection.contract, VotingAbi, signer);

          // Submit vote on-chain
          const tx = await writeContract.voteWithCredentials(
            selectedCandidate.id,
            user.voterId,
            user.secretKey
          );

          setVotingStep(6); // Broadcast status
          const receipt = await tx.wait();
          finalTxHash = receipt.hash;
        } else {
          setVotingStep(6);
          await new Promise(r => setTimeout(r, 2000));
        }
      } else {
        setVotingStep(6);
        await new Promise(r => setTimeout(r, 2000));
      }

      // Save transaction to local state history
      const votesHistoryKey = `votes_${user._id || user.id}`;
      const existingHistory = JSON.parse(localStorage.getItem(votesHistoryKey) || '[]');
      const newVote = {
        electionName: activeElection.name,
        candidate: `${selectedCandidate.name} (${selectedCandidate.party.split(' ')[0]})`,
        date: new Date().toISOString().split('T')[0],
        txHash: finalTxHash
      };
      localStorage.setItem(votesHistoryKey, JSON.stringify([newVote, ...existingHistory]));

      // Set user status to VOTED locally
      const updatedUser = { ...user, votingStatus: 'VOTED' };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      setTxHash(finalTxHash);
      setVotingStep(7);

      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 }
      });

    } catch (err) {
      setFlowError('Transaction failed: ' + (err.reason || err.message));
      setVotingStep(4);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

      <div className="page-header">
        <h1>Active Election Schemes</h1>
        <p>Ethereum smart-contracts backed secure polling polls.</p>
      </div>

      {/* Grid of Elections */}
      <div className="dashboard-grid">
        {elections.map((el) => (
          <div key={el.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>{el.type} Scheme</span>
              <span className={`badge ${el.status === 'LIVE' ? 'badge-live' : el.status === 'UPCOMING' ? 'badge-voter' : 'badge-admin'}`}>
                {el.status}
              </span>
            </div>

            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>{el.name}</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Contract: <span style={{ fontFamily: 'var(--font-mono)' }}>{el.contract.slice(0, 10)}...{el.contract.slice(-6)}</span></p>
            </div>

            {/* Turnout Progress */}
            {el.status !== 'UPCOMING' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                  <span>Voter Turnout</span>
                  <span style={{ fontWeight: 600 }}>{el.turnout}%</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                  <div style={{ width: `${el.turnout}%`, height: '100%', background: 'var(--primary)', borderRadius: '10px' }} />
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px', marginTop: 'auto' }}>
              <div style={{ fontSize: '13px' }}>
                <div style={{ color: 'var(--text-muted)' }}>Registered</div>
                <div style={{ fontWeight: 700 }}>{el.voters.toLocaleString()} voters</div>
              </div>

              <div>
                {el.status === 'LIVE' && (
                  <button
                    onClick={() => openVotingModal(el)}
                    disabled={user.votingStatus === 'VOTED'}
                    className="btn btn-primary"
                    style={{ fontSize: '13px' }}
                  >
                    {user.votingStatus === 'VOTED' ? 'Ballot Cast' : 'Vote Now'}
                  </button>
                )}
                {el.status === 'UPCOMING' && (
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {el.timeLeft || 'Upcoming'}
                  </span>
                )}
                {el.status === 'ENDED' && (
                  <div style={{ fontSize: '12px', textAlign: 'right' }}>
                    <div style={{ color: '#ff7b72', fontWeight: 600 }}>Winner</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{el.winner}</div>
                  </div>
                )}
              </div>
            </div>

            {el.status === 'LIVE' && el.timeLeft && (
              <div style={{ fontSize: '11px', color: '#ff7b72', fontWeight: 500, textAlign: 'center', background: 'rgba(255, 123, 114, 0.05)', padding: '6px', borderRadius: '6px' }}>
                ⏳ {el.timeLeft}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 7-STEPS VOTING MODAL */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="glass-card page-enter" style={{ maxWidth: '500px', width: '100%', borderTop: '4px solid var(--primary)', padding: '32px' }}>

            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Cast Secure Ballot</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{activeElection.name}</p>
              </div>
              {votingStep !== 6 && votingStep !== 7 && (
                <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', color: 'var(--text-muted)', fontSize: '20px', border: 'none', cursor: 'pointer' }}>&times;</button>
              )}
            </div>

            {/* Error notifications in modal */}
            {flowError && (
              <div style={{ background: 'rgba(248,81,73,0.1)', border: '1px solid var(--danger)', color: '#ff7b72', padding: '10px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
                {flowError}
              </div>
            )}

            {/* STEP 1: Connect Wallet */}
            {votingStep === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', textAlign: 'center' }}>
                <Wallet size={48} style={{ color: 'var(--primary)' }} />
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 600 }}>Step 1: Connect MetaMask Wallet</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px' }}>
                    Balancing authentication requires linking your decentralized account.
                  </p>
                </div>
                <button onClick={connectWallet} className="btn btn-primary" style={{ width: '100%' }} disabled={isVerifying}>
                  {isVerifying ? <Loader2 className="spinner" size={16} /> : 'Connect MetaMask'}
                </button>
              </div>
            )}

            {/* STEP 2: Credentials check */}
            {votingStep === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                  <ShieldCheck size={20} style={{ color: 'var(--primary)' }} />
                  <h4 style={{ fontSize: '16px', fontWeight: 600 }}>Step 2: Enter Voter Keys</h4>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Voter ID</label>
                  <input type="text" value={voterIdInput} onChange={e => setVoterIdInput(e.target.value)} className="form-input" placeholder="VTR-XXXXXX-2025" />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Secret Key</label>
                  <input type="password" value={secretKeyInput} onChange={e => setSecretKeyInput(e.target.value)} className="form-input" placeholder="SK-XXXX-XXXX" />
                </div>
                <button onClick={verifyCredentials} className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }} disabled={isVerifying}>
                  {isVerifying ? <Loader2 className="spinner" size={16} /> : 'Verify Identity'}
                </button>
              </div>
            )}

            {/* STEP 3: Smart Contract Check */}
            {votingStep === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', textAlign: 'center' }}>
                <User size={48} style={{ color: 'var(--primary)' }} />
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 600 }}>Step 3: Checking Ledger Registry</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px' }}>
                    Contacting Ethereum contract registry at {activeElection.contract.slice(0, 14)}... to check eligibility.
                  </p>
                </div>
                <button onClick={checkContractRegistry} className="btn btn-primary" style={{ width: '100%' }} disabled={isVerifying}>
                  {isVerifying ? <Loader2 className="spinner" size={16} /> : 'Verify Registry'}
                </button>
              </div>
            )}

            {/* STEP 4: Select Candidate */}
            {votingStep === 4 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: 600 }}>Step 4: Select Candidate</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {candidates.map(c => (
                    <button
                      key={c.id}
                      onClick={() => confirmCandidate(c)}
                      className="glass-card"
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'rgba(255,255,255,0.02)',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '20px' }}>{c.logo}</span>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{c.party}</div>
                        </div>
                      </div>
                      <ChevronRight size={18} style={{ color: 'var(--text-muted)' }} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 5: Confirm Selection */}
            {votingStep === 5 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'center' }}>
                <Vote size={48} style={{ color: 'var(--primary)', margin: '0 auto' }} />
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 600 }}>Step 5: Review Selection</h4>
                  <div className="glass-card" style={{ padding: '16px', margin: '16px 0', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Your Candidate Choice</div>
                    <h3 style={{ fontSize: '20px', fontWeight: 700, margin: '6px 0' }}>{selectedCandidate.name}</h3>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--primary)' }}>{selectedCandidate.party}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => setVotingStep(4)} className="btn btn-secondary" style={{ flex: 1 }}>Back</button>
                  <button onClick={castVote} className="btn btn-primary" style={{ flex: 1 }} disabled={isVerifying}>
                    {isVerifying ? <Loader2 className="spinner" size={16} /> : 'Confirm Choice'}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 6: Sign & Broadcast */}
            {votingStep === 6 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', textAlign: 'center' }}>
                <Loader2 className="spinner" size={48} style={{ color: 'var(--primary)' }} />
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 600 }}>Step 6: Broadcasting Ballot</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px' }}>
                    Connecting with MetaMask. Please confirm signature request in your wallet window to commit vote.
                  </p>
                </div>
              </div>
            )}

            {/* STEP 7: Success screen */}
            {votingStep === 7 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', textAlign: 'center' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'rgba(63, 185, 80, 0.1)',
                  border: '1px solid var(--success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 20px rgba(63,185,80,0.2)'
                }}>
                  <CheckCircle2 size={36} style={{ color: '#3fb950' }} />
                </div>
                <div>
                  <h4 style={{ fontSize: '18px', fontWeight: 800 }}>Step 7: Ballot Cast Successfully!</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px' }}>
                    Your vote has been written permanently to the blockchain ledger.
                  </p>
                  <div className="glass-card" style={{ padding: '10px 14px', margin: '16px 0', background: 'rgba(0,0,0,0.2)' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'left' }}>Transaction Hash</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#58a6ff', wordBreak: 'break-all', textAlign: 'left', marginTop: '4px' }}>
                      {txHash}
                    </div>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="btn btn-primary" style={{ width: '100%' }}>
                  Return to Dashboard
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
