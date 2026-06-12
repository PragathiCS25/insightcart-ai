import React, { useState, useEffect, useRef } from 'react';
import { askAI, getSuggestions } from '../services/api';

export default function AskAI() {
  const [messages, setMessages]       = useState([]);
  const [input, setInput]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    getSuggestions().then(r => setSuggestions(r.data)).catch(()=>{});
    setMessages([{
      role: 'ai',
      text: "Hi! I'm InsightCart AI 👋 I have full access to your store data — orders, customers, products, and trends. Ask me anything about your business!",
      time: new Date()
    }]);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (question) => {
    const q = question || input.trim();
    if (!q) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: q, time: new Date() }]);
    setLoading(true);
    try {
      const res = await askAI(q);
      setMessages(prev => [...prev, {
        role: 'ai',
        text: res.data.answer,
        context: res.data.context,
        time: new Date()
      }]);
    } catch(e) {
      setMessages(prev => [...prev, {
        role: 'ai',
        text: '❌ Error connecting to AI. Make sure ANTHROPIC_API_KEY is set in your .env file.',
        time: new Date()
      }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div style={{maxWidth:820, margin:'0 auto'}}>
      <div style={{backgroundColor:'#1e293b', borderRadius:12, border:'1px solid #334155', overflow:'hidden', display:'flex', flexDirection:'column', height:'75vh'}}>

        {/* Header */}
        <div style={{padding:'16px 20px', borderBottom:'1px solid #334155', display:'flex', alignItems:'center', gap:10}}>
          <span style={{fontSize:24}}>🤖</span>
          <div>
            <div style={{fontWeight:700, color:'#38bdf8'}}>Ask AI Anything</div>
            <div style={{fontSize:12, color:'#94a3b8'}}>Powered by Claude — reads your live store data</div>
          </div>
          <span style={{marginLeft:'auto', backgroundColor:'#22c55e22', color:'#22c55e', padding:'3px 10px', borderRadius:20, fontSize:11}}>● Online</span>
        </div>

        {/* Messages */}
        <div style={{flex:1, overflowY:'auto', padding:20, display:'flex', flexDirection:'column', gap:14}}>
          {messages.map((msg, i) => (
            <div key={i} style={{display:'flex', justifyContent: msg.role==='user' ? 'flex-end' : 'flex-start'}}>
              <div style={{
                maxWidth:'80%',
                backgroundColor: msg.role==='user' ? '#38bdf8' : '#0f172a',
                color: msg.role==='user' ? '#0f172a' : '#e2e8f0',
                padding:'12px 16px', borderRadius:12,
                borderBottomRightRadius: msg.role==='user' ? 2 : 12,
                borderBottomLeftRadius:  msg.role==='ai'   ? 2 : 12,
                fontSize:13, lineHeight:1.6,
                whiteSpace:'pre-wrap'
              }}>
                {msg.role === 'ai' && <div style={{fontSize:11, color:'#38bdf8', fontWeight:600, marginBottom:4}}>InsightCart AI</div>}
                {msg.text}
                {msg.context && (
                  <div style={{marginTop:8, paddingTop:8, borderTop:'1px solid #334155', display:'flex', gap:10, flexWrap:'wrap'}}>
                    <span style={{fontSize:10, color:'#94a3b8'}}>Week Revenue: ${msg.context.weekRevenue?.toFixed(0)}</span>
                    <span style={{fontSize:10, color:'#94a3b8'}}>Growth: {msg.context.weekGrowth}%</span>
                    <span style={{fontSize:10, color:'#ef4444'}}>At Risk: {msg.context.highRiskCount} customers</span>
                    <span style={{fontSize:10, color:'#f59e0b'}}>Critical Stock: {msg.context.criticalStockCount}</span>
                  </div>
                )}
                <div style={{fontSize:10, color: msg.role==='user' ? '#0f172a99' : '#94a3b8', marginTop:4, textAlign:'right'}}>
                  {msg.time.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div style={{display:'flex', justifyContent:'flex-start'}}>
              <div style={{backgroundColor:'#0f172a', padding:'12px 16px', borderRadius:12, borderBottomLeftRadius:2}}>
                <div style={{color:'#38bdf8', fontSize:13}}>⏳ Analysing your store data...</div>
              </div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && suggestions.length > 0 && (
          <div style={{padding:'0 20px 12px', display:'flex', gap:8, flexWrap:'wrap'}}>
            {suggestions.slice(0,4).map((s,i) => (
              <button key={i} onClick={() => send(s)}
                style={{backgroundColor:'#1e293b', color:'#38bdf8', border:'1px solid #38bdf833', borderRadius:20, padding:'6px 12px', fontSize:12, cursor:'pointer'}}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{padding:'14px 20px', borderTop:'1px solid #334155', display:'flex', gap:10}}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask anything — e.g. Why did sales drop this week?"
            style={{flex:1, backgroundColor:'#0f172a', border:'1px solid #334155', borderRadius:8, padding:'10px 14px', color:'white', fontSize:13, outline:'none'}}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()}
            style={{backgroundColor: loading || !input.trim() ? '#334155' : '#38bdf8', color: loading || !input.trim() ? '#94a3b8' : '#0f172a',
              border:'none', borderRadius:8, padding:'10px 20px', fontWeight:700, cursor: loading||!input.trim() ? 'not-allowed':'pointer', fontSize:13}}>
            Send ↗
          </button>
        </div>
      </div>

      {/* All suggestions below */}
      <div style={{marginTop:16}}>
        <div style={{color:'#94a3b8', fontSize:12, marginBottom:10}}>💡 Try asking:</div>
        <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
          {suggestions.map((s,i) => (
            <button key={i} onClick={() => send(s)}
              style={{backgroundColor:'#1e293b', color:'#94a3b8', border:'1px solid #334155', borderRadius:20, padding:'6px 14px', fontSize:12, cursor:'pointer'}}>
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
