import React, { useState, useEffect } from 'react';
import { useApp } from '../App';
import { ExternalLink } from 'lucide-react';

export default function History() {
  const { user } = useApp();
  const [votesHistory, setVotesHistory] = useState([
    { electionName: "General Parliament Election 2025", candidate: "Arjun Mehta (NPP)", date: "2025-11-12", txHash: "0x4c2b9a7f80d19e83cf6a8e527db30f9a21b47c0500e2389d7fa02187b8d49a3c" }
  ]);

  useEffect(() => {
    if (user) {
      const localVotes = localStorage.getItem(`votes_${user._id || user.id}`);
      if (localVotes) {
        setVotesHistory(JSON.parse(localVotes));
      }
    }
  }, [user]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1>Activity Logs</h1>
          <p>Review your historical blockchain voting receipts.</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>
          Blockchain Ballot Logs ({votesHistory.length})
        </h3>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)', fontSize: '13px' }}>
                <th style={{ padding: '12px' }}>Election Name</th>
                <th style={{ padding: '12px' }}>Choice Cast</th>
                <th style={{ padding: '12px' }}>Date Cast</th>
                <th style={{ padding: '12px' }}>On-Chain Transaction Hash</th>
                <th style={{ padding: '12px' }}>Verification Link</th>
              </tr>
            </thead>
            <tbody>
              {votesHistory.map((v, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '14px' }}>
                  <td style={{ padding: '12px', fontWeight: 600 }}>{v.electionName}</td>
                  <td style={{ padding: '12px' }}>{v.candidate}</td>
                  <td style={{ padding: '12px' }}>{v.date}</td>
                  <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-link)' }}>
                    {v.txHash}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <a href={`https://sepolia.etherscan.io/tx/${v.txHash}`} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', padding: '4px 8px' }}>
                      <span>Verify receipt</span>
                      <ExternalLink size={12} />
                    </a>
                  </td>
                </tr>
              ))}
              {votesHistory.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No votes recorded on-chain yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
