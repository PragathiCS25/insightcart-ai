import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { getDashboard, getAlerts, markAlertRead, markAllRead, predictChurn, predictStockout, genChurnAlerts } from '../services/api';

const COLORS = ['#38bdf8','#a855f7','#22c55e','#f59e0b','#ef4444'];
const s = { card: { backgroundColor:'#1e293b', borderRadius:12, padding:20, border:'1px solid #334155' } };

const severityColor = { critical:'#ef4444', warning:'#f59e0b', info:'#38bdf8' };
const severityBg    = { critical:'#ef444420', warning:'#f59e0b20', info:'#38bdf820' };

const tooltipStyle = { backgroundColor:'#1e293b', border:'1px solid #334155', color:'#f1f5f9' };
const tooltipItemStyle = { color:'#f1f5f9' };

export default function Dashboard() {
  const [data, setData]       = useState(null);
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [runMsg, setRunMsg]   = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [d, a] = await Promise.all([getDashboard(), getAlerts()]);
      setData(d.data); setAlerts(a.data);
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  const runAI = async () => {
    setRunning(true); setRunMsg('Running AI predictions...');
    try {
      await predictChurn();   setRunMsg('Churn predictions done...');
      await predictStockout(); setRunMsg('Stock predictions done...');
      await genChurnAlerts();  setRunMsg('Alerts generated!');
      await load();
    } catch(e) { setRunMsg('Error: ' + e.message); }
    setRunning(false);
    setTimeout(() => setRunMsg(''), 3000);
  };

  const handleRead = async (id) => {
    await markAlertRead(id);
    setAlerts(alerts.map(a => a._id === id ? {...a, isRead:true} : a));
  };

  const handleReadAll = async () => {
    await markAllRead();
    setAlerts(alerts.map(a => ({...a, isRead:true})));
  };

  if (loading) return <div style={{textAlign:'center',padding:60,color:'#94a3b8'}}>Loading dashboard...</div>;
  if (!data)   return <div style={{textAlign:'center',padding:60,color:'#ef4444'}}>Failed to load data. Is the server running?</div>;

  const { kpis, revenueByDay, revenueByCategory, topProducts } = data;

  const kpiCards = [
    { label:'Total Revenue',   value:`$${kpis.totalRevenue.toLocaleString()}`, icon:'💰', color:'#38bdf8', sub:`$${kpis.weekRevenue.toFixed(0)} this week` },
    { label:'Week Growth',     value:`${kpis.weekGrowth}%`,                   icon:'📈', color:'#22c55e', sub:`vs last week` },
    { label:'Total Orders',    value:kpis.totalOrders,                         icon:'📦', color:'#a855f7', sub:`${kpis.weekOrders} this week` },
    { label:'Total Customers', value:kpis.totalCustomers,                      icon:'👥', color:'#f59e0b', sub:`${kpis.atRiskCustomers} at risk` },
    { label:'Critical Stock',  value:kpis.criticalStock,                       icon:'🚨', color:'#ef4444', sub:`of ${kpis.totalProducts} products` },
    { label:'Unread Alerts',   value:kpis.unreadAlerts,                        icon:'🔔', color:'#38bdf8', sub:`action needed` },
  ];

  return (
    <div>
      {/* Run AI Button */}
      <div style={{...s.card, marginBottom:20, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div>
          <div style={{fontWeight:700, fontSize:16, marginBottom:3}}>🤖 Run AI Analysis</div>
          <div style={{color:'#94a3b8', fontSize:13}}>Updates churn predictions, stock forecasts, and alerts</div>
          {runMsg && <div style={{color:'#22c55e', fontSize:13, marginTop:4}}>{runMsg}</div>}
        </div>
        <button onClick={runAI} disabled={running} style={{backgroundColor: running?'#334155':'#38bdf8', color: running?'#94a3b8':'#0f172a', border:'none', borderRadius:8, padding:'10px 24px', fontWeight:700, fontSize:14, cursor: running?'not-allowed':'pointer'}}>
          {running ? 'Analysing...' : 'Run AI Now'}
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:20}}>
        {kpiCards.map((k,i) => (
          <div key={i} style={{...s.card, border:`1px solid ${k.color}33`}}>
            <div style={{fontSize:26, marginBottom:6}}>{k.icon}</div>
            <div style={{fontSize:26, fontWeight:700, color:k.color}}>{k.value}</div>
            <div style={{color:'#e2e8f0', fontSize:13, fontWeight:600}}>{k.label}</div>
            <div style={{color:'#94a3b8', fontSize:11, marginTop:2}}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{display:'grid', gridTemplateColumns:'2fr 1fr', gap:16, marginBottom:20}}>
        <div style={s.card}>
          <div style={{fontWeight:600, marginBottom:14, color:'#e2e8f0'}}>📈 Revenue Last 7 Days</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueByDay.map(d => ({ date: d._id ? d._id.slice(5) : '', revenue: d.revenue, orders: d.orders }))}>
              <XAxis dataKey="date" stroke="#94a3b8" tick={{fontSize:11}}/>
              <YAxis stroke="#94a3b8" tick={{fontSize:11}}/>
              <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle}/>
              <Bar dataKey="revenue" fill="#38bdf8" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={s.card}>
          <div style={{fontWeight:600, marginBottom:14, color:'#e2e8f0'}}>🗂️ Revenue by Category</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={revenueByCategory.map(d => ({name: d._id, value: Math.round(d.revenue)}))}
                cx="50%" cy="50%" outerRadius={70} dataKey="value"
                label={({name, percent}) => `${name} ${(percent*100).toFixed(0)}%`}
                labelStyle={{fontSize:10, fill:'#e2e8f0'}}>
                {revenueByCategory.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products + Alerts */}
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:16}}>
        <div style={s.card}>
          <div style={{fontWeight:600, marginBottom:14, color:'#e2e8f0'}}>🏆 Top Products This Month</div>
          {topProducts.map((p,i) => (
            <div key={i} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid #334155'}}>
              <div>
                <div style={{fontSize:13, fontWeight:600, color:'#e2e8f0'}}>{p._id}</div>
                <div style={{fontSize:11, color:'#94a3b8'}}>{p.units} units sold</div>
              </div>
              <div style={{color:'#38bdf8', fontWeight:700}}>${p.revenue.toFixed(0)}</div>
            </div>
          ))}
        </div>

        <div style={s.card}>
          <div style={{fontWeight:600, marginBottom:14, color:'#e2e8f0', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <span>🚨 Live Alerts ({alerts.filter(a => !a.isRead).length} unread)</span>
            <button onClick={handleReadAll} style={{backgroundColor:'transparent', color:'#94a3b8', border:'1px solid #334155', borderRadius:6, padding:'3px 8px', fontSize:11, cursor:'pointer'}}>Mark all read</button>
          </div>
          <div style={{maxHeight:260, overflowY:'auto'}}>
            {alerts.slice(0,8).map(alert => (
              <div key={alert._id} onClick={() => handleRead(alert._id)}
                style={{padding:'10px', borderRadius:8, marginBottom:6, cursor:'pointer', opacity: alert.isRead ? 0.5 : 1,
                  backgroundColor: severityBg[alert.severity], border:`1px solid ${severityColor[alert.severity]}33`}}>
                <div style={{fontSize:12, fontWeight:600, color: severityColor[alert.severity], marginBottom:2}}>{alert.title}</div>
                <div style={{fontSize:11, color:'#94a3b8'}}>{alert.message}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}