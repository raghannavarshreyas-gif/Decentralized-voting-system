import React, { useState, useEffect, useRef } from 'react';
import { Download, Info, RefreshCw } from 'lucide-react';
import { useApp } from '../App';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Polls() {
  const { theme } = useApp();
  const [lastUpdated, setLastUpdated] = useState('Just now');
  
  const isDark = theme === 'dark';
  const textColor = isDark ? '#f0f6fc' : '#1f2328';
  const mutedColor = isDark ? '#8b949e' : '#57606a';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.06)';
  
  // Refs for download as PNG functionality
  const chartRefs = {
    standings: useRef(null),
    trends: useRef(null),
    demographics: useRef(null),
    issues: useRef(null),
    winProb: useRef(null),
    regional: useRef(null)
  };

  // 1. Current Poll Standings Data
  const [standingsData, setStandingsData] = useState({
    labels: ['Arjun Mehta (NPP)', 'Priya Sharma (UDF)', 'Rahul Nair (GFA)', 'Others'],
    datasets: [{
      label: 'Support %',
      data: [43, 36, 14, 7],
      backgroundColor: [
        'rgba(88, 166, 255, 0.85)', // NPP Blue
        'rgba(255, 123, 114, 0.85)', // UDF Orange
        'rgba(63, 185, 80, 0.85)',  // GFA Green
        'rgba(139, 148, 158, 0.85)'  // Others Gray
      ],
      borderColor: ['#58a6ff', '#ff7b72', '#3fb950', '#8b949e'],
      borderWidth: 1.5,
      borderRadius: 6
    }]
  });

  // 2. Poll Trend Over 6 Months Data
  const [trendsData, setTrendsData] = useState({
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec 2025'],
    datasets: [
      {
        label: 'Arjun Mehta (NPP)',
        data: [38, 40, 41, 43, 43, 43],
        borderColor: '#58a6ff',
        backgroundColor: 'rgba(88, 166, 255, 0.08)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Priya Sharma (UDF)',
        data: [35, 37, 38, 36, 36, 36],
        borderColor: '#ff7b72',
        backgroundColor: 'rgba(255, 123, 114, 0.08)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Rahul Nair (GFA)',
        data: [10, 10, 12, 12, 13, 14],
        borderColor: '#3fb950',
        backgroundColor: 'rgba(63, 185, 80, 0.08)',
        fill: true,
        tension: 0.4
      }
    ]
  });

  // 3. Voter Demographics Data
  const demographicsData = {
    labels: ['Age 18-25', 'Age 26-40', 'Age 41-60', 'Age 60+'],
    datasets: [{
      data: [22, 35, 31, 12],
      backgroundColor: [
        'rgba(165, 180, 252, 0.8)',
        'rgba(99, 102, 241, 0.8)',
        'rgba(79, 70, 229, 0.8)',
        'rgba(49, 46, 129, 0.8)'
      ],
      borderWidth: 1
    }]
  };

  // 4. Issue Priority Data
  const issuesData = {
    labels: ['Economy', 'Healthcare', 'Education', 'Infrastructure', 'Climate'],
    datasets: [{
      label: 'Importance %',
      data: [78, 65, 61, 54, 47],
      backgroundColor: 'rgba(88, 166, 255, 0.7)',
      borderColor: '#58a6ff',
      borderWidth: 1,
      borderRadius: 4
    }]
  };

  // 5. Gauge / Win Probability Data
  const [winProbData, setWinProbData] = useState({
    mehta: 68,
    sharma: 28,
    nair: 4
  });

  // 6. Region-wise Support Data
  const regionalData = {
    labels: ['North Zone', 'South Zone', 'East Zone', 'West Zone'],
    datasets: [
      {
        label: 'NPP',
        data: [45, 38, 42, 47],
        backgroundColor: 'rgba(88, 166, 255, 0.8)'
      },
      {
        label: 'UDF',
        data: [35, 42, 36, 31],
        backgroundColor: 'rgba(255, 123, 114, 0.8)'
      },
      {
        label: 'GFA',
        data: [15, 12, 14, 15],
        backgroundColor: 'rgba(63, 185, 80, 0.8)'
      },
      {
        label: 'Others',
        data: [5, 8, 8, 7],
        backgroundColor: 'rgba(139, 148, 158, 0.8)'
      }
    ]
  };

  // Simulating Live updates (±0.5% noise every 30s)
  useEffect(() => {
    const timer = setInterval(() => {
      // 1. Standings update
      setStandingsData(prev => {
        const current = [...prev.datasets[0].data];
        const noise = (Math.random() - 0.5) * 1.0; // max +/- 0.5%
        current[0] = Math.max(0, parseFloat((current[0] + noise).toFixed(2)));
        current[1] = Math.max(0, parseFloat((current[1] - noise).toFixed(2)));
        current[2] = Math.max(0, parseFloat((current[2] + (Math.random() - 0.5) * 0.4).toFixed(2)));
        // Balance others
        const total = current[0] + current[1] + current[2];
        current[3] = Math.max(0, parseFloat((100 - total).toFixed(2)));
        
        return {
          ...prev,
          datasets: [{ ...prev.datasets[0], data: current }]
        };
      });

      // 2. Win probability update
      setWinProbData(prev => {
        const noise = Math.random() > 0.5 ? 1 : -1;
        const newMehta = Math.min(100, Math.max(0, prev.mehta + noise));
        const newSharma = Math.min(100, Math.max(0, prev.sharma - noise));
        return {
          mehta: newMehta,
          sharma: newSharma,
          nair: 100 - (newMehta + newSharma)
        };
      });

      setLastUpdated(new Date().toLocaleTimeString());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const downloadPNG = (chartKey, title) => {
    const chartInstance = chartRefs[chartKey].current;
    if (chartInstance) {
      const link = document.createElement('a');
      link.href = chartInstance.toBase64Image();
      link.download = `${title.toLowerCase().replace(/ /g, '_')}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };

  const genericOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: textColor, font: { family: 'Outfit' } }
      }
    },
    scales: {
      x: { grid: { color: gridColor }, ticks: { color: mutedColor } },
      y: { grid: { color: gridColor }, ticks: { color: mutedColor } }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1>Pre-Election Polls</h1>
          <p>Real-time analytics and support trends for Mumbai North Constituency.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
          <RefreshCw size={14} className="spinner" style={{ animationDuration: '30s' }} />
          <span>Live updates active (30s refresh) · Last update: {lastUpdated}</span>
        </div>
      </div>

      {/* Grid containing 6 charts */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))' }}>
        
        {/* CHART 1: Current standings */}
        <ChartCard title="Current Poll Standings" updated={lastUpdated} onDownload={() => downloadPNG('standings', 'Current Standings')}>
          <Bar
            ref={chartRefs.standings}
            data={standingsData}
            options={{
              ...genericOptions,
              animation: { duration: 400 }
            }}
          />
        </ChartCard>

        {/* CHART 2: Line chart trends */}
        <ChartCard title="6-Month Polling Trends" updated={lastUpdated} onDownload={() => downloadPNG('trends', 'Trends Over 6 Months')}>
          <Line
            ref={chartRefs.trends}
            data={trendsData}
            options={genericOptions}
          />
        </ChartCard>

        {/* CHART 3: Doughnut demographics */}
        <ChartCard title="Voter Demographics (Age)" updated="2h ago" onDownload={() => downloadPNG('demographics', 'Voter Demographics')}>
          <Doughnut
            ref={chartRefs.demographics}
            data={demographicsData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'right',
                  labels: { color: textColor, font: { family: 'Outfit' } }
                }
              }
            }}
          />
        </ChartCard>

        {/* CHART 4: Horizontal Bar priorities */}
        <ChartCard title="Priority Policy Issues" updated="2h ago" onDownload={() => downloadPNG('issues', 'Policy Priorities')}>
          <Bar
            ref={chartRefs.issues}
            data={issuesData}
            options={{
              ...genericOptions,
              indexAxis: 'y'
            }}
          />
        </ChartCard>

        {/* CHART 5: Speedometer Arcs */}
        <ChartCard title="Predicted Win Probability" updated={lastUpdated} onDownload={() => downloadPNG('winProb', 'Win Probability')}>
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', height: '100%', padding: '10px' }}>
            <Gauge progress={winProbData.mehta} name="Mehta (NPP)" color="#58a6ff" isDark={isDark} />
            <Gauge progress={winProbData.sharma} name="Sharma (UDF)" color="#ff7b72" isDark={isDark} />
            <Gauge progress={winProbData.nair} name="Nair (GFA)" color="#3fb950" isDark={isDark} />
          </div>
        </ChartCard>

        {/* CHART 6: Stacked regional */}
        <ChartCard title="Regional Support Share" updated="2h ago" onDownload={() => downloadPNG('regional', 'Regional Support')}>
          <Bar
            ref={chartRefs.regional}
            data={regionalData}
            options={{
              ...genericOptions,
              scales: {
                x: { stacked: true, grid: { color: gridColor }, ticks: { color: mutedColor } },
                y: { stacked: true, grid: { color: gridColor }, ticks: { color: mutedColor } }
              }
            }}
          />
        </ChartCard>

      </div>
    </div>
  );
}

// Chart Layout Container Component
function ChartCard({ title, updated, onDownload, children }) {
  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', minHeight: '360px' }}>
      
      {/* Title Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 700 }}>{title}</h3>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Last updated: {updated}</span>
        </div>
        <button onClick={onDownload} className="btn btn-secondary" style={{ padding: '6px 8px' }} title="Download PNG">
          <Download size={14} />
        </button>
      </div>

      {/* Actual Chart canvas */}
      <div style={{ flex: 1, position: 'relative', minHeight: '200px' }}>
        {children}
      </div>

      {/* Footer Info */}
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', fontSize: '11px', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px' }}>
        <Info size={12} />
        <span>Based on 24,400 online respondents (Mumbai constituency).</span>
      </div>
    </div>
  );
}

// Speedometer Gauge Arc drawing subcomponent
function Gauge({ progress, name, color, isDark }) {
  const data = {
    datasets: [{
      data: [progress, 100 - progress],
      backgroundColor: [color, isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.06)'],
      borderWidth: 0
    }]
  };

  return (
    <div style={{ textAlign: 'center', width: '100px' }}>
      <div style={{ height: '70px', position: 'relative' }}>
        <Doughnut
          data={data}
          options={{
            circumference: 180,
            rotation: -90,
            cutout: '80%',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { enabled: false } }
          }}
        />
        <div style={{
          position: 'absolute',
          bottom: '5px',
          left: 0, right: 0,
          fontSize: '18px',
          fontWeight: 800,
          color: 'var(--text-primary)'
        }}>
          {progress}%
        </div>
      </div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, marginTop: '4px' }}>{name}</div>
    </div>
  );
}
