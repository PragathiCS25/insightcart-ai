import React, { useState, useEffect } from 'react';
import { getProducts, predictStockout } from '../services/api';

const statusColor = { ok:'#22c55e', low:'#f59e0b', critical:'#ef4444', out:'#ff0000' };
const statusBg    = { ok:'#22c55e22', low:'#f59e0b22', critical:'#ef444422', out:'#ff000033' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [running, setRunning]   = useState(false);
  const [msg, setMsg]           = useState('');
  const [filter, setFilter]     = useState('all');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getProducts();
      setProducts(res.data);
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  const runStock = async () => {
    setRunning(true); setMsg('Running stock AI...');
    try {
      const res = await predictStockout();
      setMsg('Updated ' + res.data.results?.length + ' products');
      await load();
    } catch(e) { setMsg('Error: ' + e.message); }
    setRunning(false);
    setTimeout(() => setMsg(''), 3000);
  };

  const filtered = filter === 'all' ? products : products.filter(p => p.stockStatus === filter);

  return (
    <div>
      {/* Header */}
      <div style={{backgroundColor:'#1e293b', borderRadius:12, padding:20, marginBottom:20, border:'1px solid #334155', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div>
          <div style={{fontWeight:700, fontSize:16, marginBottom:3}}>Stock-Out Predictor + Pricing Advisor</div>
          <div style={{color:'#94a3b8', fontSize:13}}>AI forecasts when products will run out and suggests optimal prices</div>
          {msg && <div style={{color:'#22c55e', fontSize:13, marginTop:4}}>{msg}</div>}
        </div>
        <button onClick={runStock} disabled={running}
          style={{backgroundColor: running?'#334155':'#f59e0b', color:'#0f172a', border:'none', borderRadius:8, padding:'10px 20px', fontWeight:700, cursor: running?'not-allowed':'pointer'}}>
          {running ? 'Predicting...' : 'Run Stock AI'}
        </button>
      </div>

      {/* Summary cards */}
      <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20}}>
        {[
          { label:'Out of Stock',  value: products.filter(p=>p.stockStatus==='out').length,      color:'#ff0000' },
          { label:'Critical',      value: products.filter(p=>p.stockStatus==='critical').length,  color:'#ef4444' },
          { label:'Low Stock',     value: products.filter(p=>p.stockStatus==='low').length,       color:'#f59e0b' },
          { label:'Healthy Stock', value: products.filter(p=>p.stockStatus==='ok').length,        color:'#22c55e' },
        ].map((c,i) => (
          <div key={i} style={{backgroundColor:'#1e293b', borderRadius:12, padding:16, border:'1px solid ' + c.color + '33', textAlign:'center'}}>
            <div style={{fontSize:28, fontWeight:700, color:c.color}}>{c.value}</div>
            <div style={{color:'#94a3b8', fontSize:12}}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{display:'flex', gap:8, marginBottom:16}}>
        {['all','out','critical','low','ok'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{backgroundColor: filter===f ? '#38bdf8' : '#1e293b', color: filter===f ? '#0f172a' : '#94a3b8',
              border:'1px solid #334155', borderRadius:8, padding:'6px 14px', cursor:'pointer', fontSize:12, fontWeight:600, textTransform:'capitalize'}}>
            {f === 'all' ? 'All (' + products.length + ')' : f}
          </button>
        ))}
      </div>

      {/* Products Table */}
      {loading ? <div style={{color:'#94a3b8', padding:20}}>Loading...</div> : (
        <div style={{backgroundColor:'#1e293b', borderRadius:12, border:'1px solid #334155', overflow:'hidden'}}>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr style={{backgroundColor:'#0f172a'}}>
                {['Product','Category','Price','Stock','Daily Sales','Days Until Stockout','Suggested Price','Status'].map(h => (
                  <th key={h} style={{padding:'12px 14px', textAlign:'left', color:'#94a3b8', fontSize:11, fontWeight:600, borderBottom:'1px solid #334155'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p,i) => (
                <tr key={p._id} style={{borderBottom:'1px solid #334155', backgroundColor: i%2===0 ? '#1e293b' : '#162032'}}>
                  <td style={{padding:'12px 14px', fontSize:13, fontWeight:600, color:'#e2e8f0'}}>{p.name}</td>
                  <td style={{padding:'12px 14px', color:'#94a3b8', fontSize:12}}>{p.category}</td>
                  <td style={{padding:'12px 14px', color:'#38bdf8', fontSize:13, fontWeight:600}}>${p.price}</td>
                  <td style={{padding:'12px 14px', color: p.stock === 0 ? '#ff0000' : p.stock <= 5 ? '#f59e0b' : '#22c55e', fontSize:13, fontWeight:700}}>{p.stock}</td>
                  <td style={{padding:'12px 14px', color:'#94a3b8', fontSize:12}}>{p.dailySalesRate}/day</td>
                  <td style={{padding:'12px 14px'}}>
                    {p.stockoutPrediction !== null ? (
                      <span style={{color: p.stockoutPrediction <= 3 ? '#ff0000' : p.stockoutPrediction <= 7 ? '#f59e0b' : '#22c55e', fontWeight:600, fontSize:13}}>
                        {p.stockoutPrediction === 0 ? 'OUT NOW' : p.stockoutPrediction + ' days'}
                      </span>
                    ) : <span style={{color:'#94a3b8'}}>-</span>}
                  </td>
                  <td style={{padding:'12px 14px'}}>
                    {p.suggestedPrice && p.suggestedPrice !== p.price ? (
                      <span style={{color:'#a855f7', fontSize:12, fontWeight:600}}>
                        ${p.suggestedPrice} <span style={{color:'#94a3b8', fontSize:10}}>(save {(((p.price - p.suggestedPrice)/p.price)*100).toFixed(0)}%)</span>
                      </span>
                    ) : <span style={{color:'#94a3b8', fontSize:12}}>OK at ${p.price}</span>}
                  </td>
                  <td style={{padding:'12px 14px'}}>
                    <span style={{backgroundColor: statusBg[p.stockStatus], color: statusColor[p.stockStatus], padding:'3px 10px', borderRadius:12, fontSize:11, fontWeight:700, textTransform:'uppercase'}}>{p.stockStatus}</span>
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