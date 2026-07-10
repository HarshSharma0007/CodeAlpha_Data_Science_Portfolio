import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Tooltip, Legend
} from 'chart.js';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

/* ─── Channel config ─────────────────────────────────────────── */
const CHANNELS = {
  TV:        { icon:'📺', col:'#10b981', glow:'#10b98155', grad:'linear-gradient(135deg,#10b981,#059669)', tagline:'Highest ROI channel' },
  Radio:     { icon:'📻', col:'#f59e0b', glow:'#f59e0b55', grad:'linear-gradient(135deg,#f59e0b,#d97706)', tagline:'Strong synergy with TV' },
  Newspaper: { icon:'📰', col:'#3b82f6', glow:'#3b82f655', grad:'linear-gradient(135deg,#3b82f6,#2563eb)', tagline:'Low marginal impact' },
};

/* ─── Slider ─────────────────────────────────────────────────── */
const ACCENTS = { emerald:'#10b981', amber:'#f59e0b', blue:'#3b82f6' };

function Slider({ label, name, value, onChange, min, max, step = 0.1, accent, displayVal }) {
  const col = ACCENTS[accent] || accent;
  const pct = ((value - min) / (max - min)) * 100;
  const thumbClass = `thumb-${name}`;
  return (
    <div style={{ marginBottom: 4 }}>
      <style>{`
        .${thumbClass}::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 22px; height: 22px; border-radius: 50%;
          background: #fff;
          border: 3px solid ${col};
          box-shadow: 0 0 0 4px ${col}33, 0 0 12px ${col};
          cursor: pointer;
          margin-top: -8px;
        }
        .${thumbClass}::-webkit-slider-runnable-track {
          background: rgba(255,255,255,0.1);
          height: 6px; border-radius: 6px;
        }
      `}</style>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
        <span style={{ fontSize:14, fontWeight:600, color:'rgba(255,255,255,0.55)' }}>{label}</span>
        <span style={{ fontSize:14, fontWeight:900, fontFamily:'monospace', color:col }}>{displayVal}</span>
      </div>
      <div style={{ position:'relative', display:'flex', alignItems:'center' }}>
        <div style={{ position:'absolute', height:6, borderRadius:6, left:0, pointerEvents:'none',
          width:`${pct}%`, background:col, boxShadow:`0 0 8px ${col}99` }} />
        <input type="range" name={name} min={min} max={max} step={step} value={value}
          onChange={onChange}
          className={thumbClass}
          style={{ WebkitAppearance:'none', width:'100%', height:6,
            background:'transparent', borderRadius:6, cursor:'pointer',
            outline:'none', position:'relative', zIndex:1 }} />
      </div>
    </div>
  );
}

/* ─── App ────────────────────────────────────────────────────── */
export default function App() {
  const [form, setForm] = useState({ tv: 150, radio: 25, newspaper: 20 });
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState(null);
  const [apiOk,   setApiOk]   = useState(null);

  useEffect(() => {
    axios.get('http://localhost:8002/health')
      .then(r => setApiOk(r.data.model_loaded))
      .catch(() => setApiOk(false));
  }, []);

  const onChange = e => {
    setForm(f => ({ ...f, [e.target.name]: parseFloat(e.target.value) }));
  };

  const predict = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await axios.post('http://localhost:8002/predict', form);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Cannot reach API. Start the FastAPI backend on port 8002.');
    } finally { setLoading(false); }
  }, [form]);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Enter') predict(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [predict]);

  const totalBudget = form.tv + form.radio + form.newspaper;

  /* Feature importance chart */
  const imp = result?.feature_importance;
  const chartData = imp ? {
    labels: ['TV', 'Radio', 'Newspaper'],
    datasets: [{
      label: 'Importance',
      data: [imp.TV, imp.Radio, imp.Newspaper],
      backgroundColor: ['#10b98188', '#f59e0b88', '#3b82f688'],
      borderColor: ['#10b981', '#f59e0b', '#3b82f6'],
      borderWidth: 2,
      borderRadius: 8,
    }],
  } : null;
  const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    indexAxis: 'y',
    scales: {
      x: { grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ color:'rgba(255,255,255,0.4)', font:{ family:'Outfit', size:11 } }, max: 1 },
      y: { grid:{ display:false }, ticks:{ color:'rgba(255,255,255,0.5)', font:{ family:'Outfit', size:13, weight:700 } } },
    },
    plugins: { legend:{ display:false }, tooltip:{ callbacks:{ label:c => `${(c.parsed.x*100).toFixed(1)}%` } } },
  };

  const SLIDERS = [
    { label:'TV Budget',        name:'tv',        min:0, max:300, step:1, accent:'emerald', displayVal:`$${form.tv.toLocaleString()}k` },
    { label:'Radio Budget',     name:'radio',     min:0, max:50,  step:0.5, accent:'amber',  displayVal:`$${form.radio.toLocaleString()}k` },
    { label:'Newspaper Budget', name:'newspaper', min:0, max:115, step:1, accent:'blue',    displayVal:`$${form.newspaper.toLocaleString()}k` },
  ];

  return (
    <div style={{ background:'#080f18', minHeight:'100vh', fontFamily:"'Outfit',sans-serif", color:'#fff' }}>
      {/* Fixed Grid Background */}
      <div style={{
        position:'fixed', inset:0, zIndex:0, pointerEvents:'none',
        backgroundImage: 'linear-gradient(rgba(16,185,129,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px'
      }} />

      {/* Fixed Orbs */}
      {[
        { w:480,h:480, bg:'#10b98128', t:'-100px', r:'-100px', delay:'0s' },
        { w:400,h:400, bg:'#f5960b28', b:'-100px', l:'-80px', delay:'-7s' },
        { w:340,h:340, bg:'#3b82f428', b:'15%', r:'10%', delay:'-14s' },
      ].map((o,i) => (
        <div key={i} style={{
          position:'fixed', borderRadius:'50%', filter:'blur(100px)',
          width:o.w, height:o.h, background:o.bg,
          top:o.t, bottom:o.b, left:o.l, right:o.r,
          pointerEvents:'none', zIndex:0,
          animation:`drift 20s ease-in-out ${o.delay} infinite`,
        }} />
      ))}

      <style>{`
        @keyframes drift { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-40px) scale(1.06)} }
        @keyframes floatImg { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-16px) rotate(1deg)} }
      `}</style>

      {/* ── NAVBAR ─────────────────────────────────────────────── */}
      <nav style={{
        position:'sticky', top:0, zIndex:50, width:'100%',
        background:'rgba(8,15,24,0.8)', backdropFilter:'blur(20px)',
        borderBottom:'1px solid rgba(16,185,129,0.1)',
      }}>
        <div style={{ maxWidth:960, margin:'0 auto', padding:'16px 24px',
          display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:42,height:42, borderRadius:12, display:'flex',
              alignItems:'center', justifyContent:'center', fontSize:22,
              background:'linear-gradient(135deg,#10b981,#f59e0b)',
              boxShadow:'0 6px 20px rgba(16,185,129,0.4)' }}>📊</div>
            <div>
              <div style={{ fontWeight:900, fontSize:17, lineHeight:1.2 }}>Sales Predictor</div>
              <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', fontWeight:700,
                textTransform:'uppercase', letterSpacing:'0.12em' }}>
                CodeAlpha · Advertising Analytics
              </div>
            </div>
          </div>
          <div style={{
            display:'flex', alignItems:'center', gap:8, padding:'6px 14px',
            borderRadius:999, fontSize:12, fontWeight:700,
            background: apiOk ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
            border:`1px solid ${apiOk ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
            color: apiOk ? '#10b981' : '#f87171',
          }}>
            <span style={{ width:8,height:8, borderRadius:'50%', display:'block',
              background: apiOk ? '#34d399' : '#f87171',
              animation: apiOk ? 'pulse 1.5s ease-in-out infinite' : 'none' }} />
            {apiOk ? 'API Online' : apiOk === false ? 'API Offline' : 'Checking…'}
          </div>
        </div>
      </nav>

      {/* ── HERO ───────────────────────────────────────────────── */}
      <section style={{ textAlign:'center', padding:'60px 24px 40px', position:'relative', zIndex:10 }}>
        <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }}>
          <div style={{
            display:'inline-flex', alignItems:'center', gap:8,
            padding:'8px 20px', borderRadius:999, marginBottom:20,
            background:'rgba(16,185,129,0.12)', border:'1px solid rgba(16,185,129,0.3)',
            color:'#6ee7b7', fontSize:12, fontWeight:700, letterSpacing:'0.1em',
            textTransform:'uppercase',
          }}>
            <span style={{ width:8,height:8,borderRadius:'50%',background:'#34d399',
              animation:'pulse 1.5s ease-in-out infinite' }} />
            CodeAlpha Data Science Internship
          </div>
          <h1 style={{ fontSize:'clamp(40px,6vw,70px)', fontWeight:900, lineHeight:1.1, marginBottom:16 }}>
            <span style={{ color:'#fff' }}>Sales </span>
            <span style={{ background:'linear-gradient(135deg,#10b981,#f59e0b,#ef4444)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Prediction
            </span>
          </h1>
          <p style={{ fontSize:17, color:'rgba(255,255,255,0.4)', maxWidth:520, margin:'0 auto' }}>
            Set advertising budgets, then click <b style={{ color:'rgba(255,255,255,0.7)' }}>Predict</b> or press <kbd style={{
              background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.15)',
              padding:'2px 8px', borderRadius:6, fontSize:13 }}>↵ Enter</kbd>
          </p>
        </motion.div>
      </section>

      {/* ── SPLIT CARD ─────────────────────────────────────────── */}
      <main style={{ position:'relative', zIndex:10, padding:'0 24px 60px' }}>
        <motion.div
          initial={{ opacity:0, y:40 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}
          style={{
            maxWidth:960, margin:'0 auto',
            background:'rgba(255,255,255,0.025)',
            backdropFilter:'blur(32px)', WebkitBackdropFilter:'blur(32px)',
            border:'1px solid rgba(255,255,255,0.07)',
            boxShadow:'0 40px 100px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.07)',
            borderRadius:28, overflow:'hidden',
            display:'grid', gridTemplateColumns:'1fr 1fr',
          }}
          className="split-grid"
        >
          {/* ── LEFT PANEL — Visual / Result ─────────────────── */}
          <div style={{
            position:'relative', minHeight:520, display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center', padding:'40px 32px',
            borderRight:'1px solid rgba(255,255,255,0.04)',
            background:'rgba(0,0,0,0.2)',
          }}>
            {/* Glow blob */}
            <div style={{
              position:'absolute', width:280, height:280, borderRadius:'50%',
              background: result ? 'rgba(16,185,129,0.2)' : 'rgba(16,185,129,0.15)',
              filter:'blur(60px)', pointerEvents:'none',
              transition:'background 0.8s ease',
            }} />

            <AnimatePresence mode="wait">
              {/* Idle state */}
              {!result && (
                <motion.div key="idle" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                  style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:24, textAlign:'center', position:'relative', zIndex:2 }}>
                  <div style={{ fontSize:80, animation:'floatImg 5s ease-in-out infinite',
                    filter:'drop-shadow(0 20px 40px rgba(16,185,129,0.4))' }}>
                    📊
                  </div>
                  <div>
                    <p style={{ color:'rgba(255,255,255,0.35)', fontSize:14 }}>
                      Prediction will appear here
                    </p>
                    <p style={{ color:'rgba(255,255,255,0.2)', fontSize:12, marginTop:6 }}>
                      Set budgets → Predict Sales
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Result state */}
              {result && (
                <motion.div key="result"
                  initial={{ opacity:0, scale:0.88, y:20 }}
                  animate={{ opacity:1, scale:1, y:0 }}
                  exit={{ opacity:0, scale:0.9 }}
                  transition={{ type:'spring', bounce:0.4 }}
                  style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16,
                    textAlign:'center', position:'relative', zIndex:2, width:'100%' }}>

                  {/* Big emoji */}
                  <div style={{ fontSize:64, animation:'floatImg 5s ease-in-out infinite',
                    filter:'drop-shadow(0 20px 40px rgba(16,185,129,0.5))' }}>
                    🚀
                  </div>

                  {/* Budget badge */}
                  <div style={{ padding:'4px 14px', borderRadius:999, fontSize:12, fontWeight:900,
                    background:'linear-gradient(135deg,#10b981,#f59e0b)',
                    boxShadow:'0 6px 20px rgba(16,185,129,0.44)' }}>
                    ✦ Total Budget: ${totalBudget.toLocaleString()}k
                  </div>

                  {/* Big Sales Number */}
                  <div style={{ margin:'8px 0' }}>
                    <p style={{ fontSize:10, fontWeight:800, textTransform:'uppercase', color:'#10b981', letterSpacing:'0.1em' }}>
                      Predicted Sales
                    </p>
                    <p style={{ fontSize:42, fontWeight:900, color:'#fff', textShadow:'0 0 30px rgba(16,185,129,0.8)' }}>
                      {result.predicted_sales.toFixed(1)}
                    </p>
                    <p style={{ fontSize:12, color:'rgba(255,255,255,0.35)', marginTop:2 }}>
                      thousand units
                    </p>
                  </div>

                  {/* Feature Importance Chart */}
                  {chartData && (
                    <div style={{ width:'100%', padding:'10px 0', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
                      <p style={{ fontSize:10, color:'rgba(255,255,255,0.3)', fontWeight:700, textTransform:'uppercase', marginBottom:8 }}>
                        Feature Importance
                      </p>
                      <div style={{ height:110 }}>
                        <Bar data={chartData} options={chartOpts} />
                      </div>
                    </div>
                  )}

                  {/* Channel pills */}
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center' }}>
                    {Object.entries(CHANNELS).map(([ch, cfg]) => (
                      <span key={ch} style={{ fontSize:11, padding:'4px 12px', borderRadius:999,
                        fontWeight:600, background:'rgba(255,255,255,0.05)',
                        border:'1px solid rgba(255,255,255,0.1)' }}>
                        {cfg.icon} {ch}: {cfg.tagline}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── RIGHT PANEL — Controls ─────────────────────── */}
          <div style={{ padding:'40px 36px', display:'flex', flexDirection:'column', gap:28 }}>
            <div>
              <h2 style={{ fontSize:22, fontWeight:900, marginBottom:4 }}>Ad Budgets</h2>
              <p style={{ fontSize:13, color:'rgba(255,255,255,0.35)' }}>
                Adjust advertising spend per channel, then predict
              </p>
            </div>

            {/* Stat chips */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              {[
                { label:'Algorithm',   val:'RF Regressor' },
                { label:'R² Score',    val:'≈ 0.981', hi:true },
              ].map(c => (
                <div key={c.label} style={{
                  background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.09)',
                  borderRadius:14, padding:'12px 16px', textAlign:'center',
                }}>
                  <div style={{ fontSize:10, color:'rgba(255,255,255,0.35)', fontWeight:800,
                    textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>{c.label}</div>
                  <div style={{ fontWeight:700, color: c.hi ? '#34d399' : '#fff', fontSize:15 }}>{c.val}</div>
                </div>
              ))}
            </div>

            {/* Budget allocation mini-bar */}
            <div>
              <p style={{ fontSize:10, fontWeight:800, textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:8 }}>
                Budget Allocation
              </p>
              <div style={{ display:'flex', height:8, borderRadius:8, overflow:'hidden', gap:2 }}>
                {totalBudget > 0 && <>
                  <div style={{ flex: form.tv / totalBudget, background:'#10b981', borderRadius:8, transition:'flex .3s' }} />
                  <div style={{ flex: form.radio / totalBudget, background:'#f59e0b', borderRadius:8, transition:'flex .3s' }} />
                  <div style={{ flex: form.newspaper / totalBudget, background:'#3b82f6', borderRadius:8, transition:'flex .3s' }} />
                </>}
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', marginTop:6 }}>
                {[
                  { label:'TV', col:'#10b981', val:form.tv },
                  { label:'Radio', col:'#f59e0b', val:form.radio },
                  { label:'News', col:'#3b82f6', val:form.newspaper },
                ].map(c => (
                  <span key={c.label} style={{ fontSize:10, color:c.col, fontWeight:700 }}>
                    {c.label}: {totalBudget > 0 ? Math.round(c.val / totalBudget * 100) : 0}%
                  </span>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
              {SLIDERS.map(s => (
                <Slider key={s.name} {...s} value={form[s.name]} onChange={onChange} />
              ))}
            </div>

            {/* Error */}
            {error && (
              <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)',
                borderRadius:14, padding:'12px 16px', color:'#fca5a5', fontSize:13, fontWeight:500 }}>
                ⚠ {error}
              </div>
            )}

            {/* Predict Button */}
            <motion.button
              whileHover={{ scale:1.03, boxShadow:'0 14px 44px rgba(16,185,129,0.65)' }}
              whileTap={{ scale:0.97 }}
              onClick={predict}
              disabled={loading}
              style={{
                width:'100%', padding:'16px 0',
                background:'linear-gradient(135deg,#10b981,#f59e0b,#ef4444)',
                border:'none', borderRadius:16, color:'#fff',
                fontWeight:900, fontSize:17, cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow:'0 8px 32px rgba(16,185,129,0.45), inset 0 1px 0 rgba(255,255,255,0.2)',
                display:'flex', alignItems:'center', justifyContent:'center', gap:10,
                opacity: loading ? 0.7 : 1,
                transition:'opacity .2s',
              }}>
              {loading ? (
                <>
                  <span style={{ width:20,height:20,borderRadius:'50%',display:'inline-block',
                    border:'2px solid rgba(255,255,255,0.4)',borderTopColor:'#fff',
                    animation:'spin .7s linear infinite' }} />
                  Predicting…
                </>
              ) : (
                <>📈 Predict Sales &nbsp;<span style={{ opacity:0.5, fontSize:13,fontWeight:600 }}>(↵ Enter)</span></>
              )}
            </motion.button>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
          </div>
        </motion.div>

        {/* Responsive fix */}
        <style>{`
          @media(max-width:640px){
            .split-grid { grid-template-columns:1fr !important; }
          }
        `}</style>

        {/* Feature Cards */}
        <div style={{ maxWidth:960, margin:'28px auto 0', display:'grid',
          gridTemplateColumns:'repeat(3,1fr)', gap:16 }}
          className="feat-grid">
          {[
            { icon:'⚙️', title:'ML Pipeline',       desc:'StandardScaler + RandomForestRegressor in a full sklearn pipeline' },
            { icon:'📊', title:'Feature Importance',  desc:'Real-time channel impact analysis via model feature importances' },
            { icon:'⚡', title:'< 5 ms Latency',     desc:'Pre-trained pipeline serialized with joblib + FastAPI backend' },
          ].map((c,i) => (
            <motion.div key={c.title} initial={{ opacity:0,y:24 }} animate={{ opacity:1,y:0 }}
              transition={{ delay:0.35+i*0.1 }}
              style={{ background:'rgba(255,255,255,0.025)', border:'1px solid rgba(255,255,255,0.07)',
                borderRadius:20, padding:'24px', textAlign:'center',
                transition:'transform .3s, box-shadow .3s', cursor:'default' }}
              whileHover={{ y:-4, boxShadow:'0 20px 50px rgba(0,0,0,0.4)' }}>
              <div style={{ fontSize:32, marginBottom:10 }}>{c.icon}</div>
              <div style={{ fontWeight:800, marginBottom:6, fontSize:14 }}>{c.title}</div>
              <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)', lineHeight:1.6 }}>{c.desc}</div>
            </motion.div>
          ))}
          <style>{`@media(max-width:640px){.feat-grid{grid-template-columns:1fr !important}}`}</style>
        </div>
      </main>

      {/* ── FOOTER ─────────────────────────────────────────────── */}
      <footer style={{
        borderTop:'1px solid rgba(16,185,129,0.1)',
        background:'rgba(8,15,24,0.9)', backdropFilter:'blur(20px)',
        padding:'32px 24px',
      }}>
        <div style={{ maxWidth:960, margin:'0 auto', display:'flex', flexDirection:'column',
          alignItems:'center', gap:12, textAlign:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:22 }}>📊</span>
            <div>
              <div style={{ fontWeight:900, fontSize:15 }}>Sales Prediction</div>
              <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)' }}>Data Science · Regression</div>
            </div>
          </div>
          <div>
            <p style={{ fontWeight:700, fontSize:14, color:'rgba(255,255,255,0.7)' }}>
              Built by <span style={{ color:'#34d399', fontWeight:900 }}>Harsh Sharma</span>
            </p>
            <p style={{ fontSize:12, color:'rgba(255,255,255,0.3)', marginTop:2 }}>
              <span style={{ color:'#f59e0b', fontWeight:800 }}>CodeAlpha</span> Data Science Internship · 2026
            </p>
          </div>
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)', width:'100%', paddingTop:14,
            display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'6px 24px',
            fontSize:11, color:'rgba(255,255,255,0.18)' }}>
            <span>Python · Scikit-learn · RandomForestRegressor</span>
            <span>FastAPI · Uvicorn · Joblib</span>
            <span>React · Vite · Chart.js · Framer Motion</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
