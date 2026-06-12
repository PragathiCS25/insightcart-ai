import React, { useState, useEffect } from 'react';
import { getCustomers, predictChurn, getChurnStats } from '../services/api';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const churnColor  = { high:'#ef4444', medium:'#f59e0b', low:'#22c55e' };
const segColor    = { champion:'#38bdf8', loyal:'#a855f7', occasional:'#f59e0b', at_risk:'#ef4444', new:'#22c55e' };
const COLORS      = ['#ef4444','#f59e0b','#22c55e'];
const tooltipStyle = { backgroundColor:'#1e293b', border:'1px solid #334155', color:'#f1f5f9' };
const tooltipItemStyle = { color:'#f1f5f9' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [stats, setStats]         = useState(null);
  const [loading, setLoading]     = useState(true);
  const [running, setRunning]     = useState(false);
  const [msg, setMsg]             = useState('');
  const [filter, setFilter]       = useState('all');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([getCustomers(), getChurnStats()]);
      setCustomers(c.data); setStats(s.data);
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  const runChurn = async () => {
    setRunning(true); setMsg('Running churn AI...');
    try {
      const res = await predictChurn();
      setMsg('Updated ' + res.data.updated + ' customers');
      await load();
    } catch(e) { setMsg('Error: ' + e.message); }
    setRunning(false);
    setTimeout(() => setMsg(''), 3000);
  };

  const filtered = filter === 'all' ? customers : customers.filter(c => c.churnLabel === filter);

  const daysSince = (date) => date ? Math.floor((Date.now() - new Date(date)) / 86400000) : 'N/A';

  return (
    <div>
      {/* Header */}
      <div style={{backgroundColor:'#1e293b', borderRadius:12, padding:20, marginBottom:20, border:'1px solid #334155', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div>
          <div style={{fontWeight:700, fontSize:16, marginBottom:3}}>Churn Prediction Engine</div>
          <div style={{color:'#94a3b8', fontSize:13}}>AI predicts which customers are about to leave</div>
          {msg && <div style={{color:'#22c55e', fontSize:13, marginTop:4}}>{msg}</div>}
        </div>
        <button onClick={runChurn} disabled={running}
          style={{backgroundColor: running?'#334155':'#a855f7', color:'white', border:'none', borderRadius:8, padding:'10px 20px', fontWeight:700, cursor: running?'not-allowed':'pointer'}}>
          {running ? 'Predicting...' : 'Run Churn AI'}
        </button>
      </div>

      {/* Stats row */}
      {stats && (
        <div style={{display:'grid', gridTemplateColumns:'2fr 1fr', gap:16, marginBottom:20}}>
          <div style={{backgroundColor:'#1e293b', borderRadius:12, padding:20, border:'1px solid #334155'}}>
            <div style={{fontWeight:600, marginBottom:12, color:'#e2e8f0'}}>Customer Segments</div>
            <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
              {stats.segmentStats.map((seg,i) => (
                <div key={i} style={{backgroundColor: (segColor[seg._id]||'#94a3b8')+'22', border:'1px solid ' + (segColor[seg._id]||'#94a3b8') + '44', borderRadius:8, padding:'10px 16px', textAlign:'center'}}>
                  <div style={{fontSize:22, fontWeight:700, color: segColor[seg._id]||'#94a3b8'}}>{seg.count}</div>
                  <div style={{fontSize:11, color:'#94a3b8', textTransform:'capitalize'}}>{seg._id}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{backgroundColor:'#1e293b', borderRadius:12, padding:20, border:'1px solid #334155'}}>
            <div style={{fontWeight:600, marginBottom:8, color:'#e2e8f0'}}>Churn Risk Split</div>
            <ResponsiveContainer width="100%" height={130}>
              <PieChart>
                <Pie data={stats.churnStats.map(s => ({name:s._id, value:s.count}))}
                  cx="50%" cy="50%" outerRadius={55} dataKey="value"
                  label={({name,value}) => name + ':' + value}
                  labelStyle={{fontSize:10, fill:'#e2e8f0'}}>
                  {stats.churnStats.map((_,i) => <Cell key={i} fill={COLORS[i]}/>)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Filter buttons */}
      <div style={{display:'flex', gap:8, marginBottom:16}}>
        {['all','high','medium','low'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{backgroundColor: filter===f ? '#38bdf8' : '#1e293b', color: filter===f ? '#0f172a' : '#94a3b8',
              border:'1px solid #334155', borderRadius:8, padding:'6px 14px', cursor:'pointer', fontSize:12, fontWeight:600, textTransform:'capitalize'}}>
            {f === 'all' ? 'All (' + customers.length + ')' : f + ' risk'}
          </button>
        ))}
      </div>

      {/* Customer Table */}
      {loading ? <div style={{color:'#94a3b8', padding:20}}>Loading...</div> : (
        <div style={{backgroundColor:'#1e293b', borderRadius:12, border:'1px solid #334155', overflow:'hidden'}}>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr style={{backgroundColor:'#0f172a'}}>
                {['Customer','Segment','Orders','Total Spent','Last Order','Churn Risk','Status'].map(h => (
                  <th key={h} style={{padding:'12px 14px', textAlign:'left', color:'#94a3b8', fontSize:12, fontWeight:600, borderBottom:'1px solid #334155'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c,i) => (
                <tr key={c._id} style={{borderBottom:'1px solid #334155', backgroundColor: i%2===0 ? '#1e293b' : '#162032'}}>
                  <td style={{padding:'12px 14px', fontSize:13, fontWeight:600, color:'#e2e8f0'}}>{c.name}</td>
                  <td style={{padding:'12px 14px'}}>
                    <span style={{backgroundColor:(segColor[c.segment]||'#94a3b8')+'22', color: segColor[c.segment]||'#94a3b8', padding:'2px 8px', borderRadius:12, fontSize:11, fontWeight:600, textTransform:'capitalize'}}>{c.segment}</span>
                  </td>
                  <td style={{padding:'12px 14px', color:'#94a3b8', fontSize:13}}>{c.totalOrders}</td>
                  <td style={{padding:'12px 14px', color:'#38bdf8', fontSize:13, fontWeight:600}}>${c.totalSpent}</td>
                  <td style={{padding:'12px 14px', color:'#94a3b8', fontSize:13}}>{daysSince(c.lastOrderDate)} days ago</td>
                  <td style={{padding:'12px 14px'}}>
                    <div style={{display:'flex', alignItems:'center', gap:6}}>
                      <div style={{flex:1, backgroundColor:'#334155', borderRadius:4, height:6, maxWidth:80}}>
                        <div style={{width:((c.churnRisk||0)*100) + '%', backgroundColor: churnColor[c.churnLabel]||'#94a3b8', height:'100%', borderRadius:4}}/>
                      </div>
                      <span style={{color: churnColor[c.churnLabel]||'#94a3b8', fontSize:12, fontWeight:600}}>{((c.churnRisk||0)*100).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td style={{padding:'12px 14px'}}>
                    <span style={{backgroundColor:(churnColor[c.churnLabel]||'#94a3b8')+'22', color: churnColor[c.churnLabel]||'#94a3b8', padding:'3px 10px', borderRadius:12, fontSize:11, fontWeight:600, textTransform:'capitalize'}}>{c.churnLabel} risk</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}