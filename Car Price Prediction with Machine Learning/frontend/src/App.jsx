import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, Filler, Tooltip, Legend
} from 'chart.js';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

/* ─── Brands config ─────────────────────────────────────────── */
const BRANDS = {
  Toyota:   { label: 'Toyota', tagline: 'Reliability & efficiency', facts: ['High resale value', 'Durable engines'], col: '#ef4444', ring: '#ef4444', glow: '#ef444455', png: '/cars/toyota.png', grad: 'linear-gradient(135deg,#ef4444,#dc2626)', base: 25000 },
  Honda:    { label: 'Honda', tagline: 'Innovative & practical', facts: ['Excellent fuel economy', 'Sporty handling'], col: '#f97316', ring: '#f97316', glow: '#f9731655', png: '/cars/honda.png', grad: 'linear-gradient(135deg,#f97316,#ea580c)', base: 23000 },
  BMW:      { label: 'BMW', tagline: 'Ultimate driving machine', facts: ['Premium luxury', 'Performance focused'], col: '#3b82f6', ring: '#3b82f6', glow: '#3b82f655', png: '/cars/bmw.png', grad: 'linear-gradient(135deg,#3b82f6,#2563eb)', base: 48000 },
  Mercedes: { label: 'Mercedes', tagline: 'The best or nothing', facts: ['Cutting-edge tech', 'Elegant design'], col: '#06b6d4', ring: '#06b6d4', glow: '#06b6d455', png: '/cars/mercedes.png', grad: 'linear-gradient(135deg,#06b6d4,#0891b2)', base: 55000 },
  Ford:     { label: 'Ford', tagline: 'Built Ford tough', facts: ['American heritage', 'Powerful trucks'], col: '#10b981', ring: '#10b981', glow: '#10b98155', png: '/cars/ford.png', grad: 'linear-gradient(135deg,#10b981,#059669)', base: 22000 },
  Audi:     { label: 'Audi', tagline: 'Vorsprung durch Technik', facts: ['Quattro AWD', 'Refined interiors'], col: '#8b5cf6', ring: '#8b5cf6', glow: '#8b5cf655', png: '/cars/audi.png', grad: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', base: 50000 },
};

const IDLE_PNG = '/cars/mercedes.png';

/* ─── Slider ─────────────────────────────────────────────────── */
const ACCENTS = { cyan:'#06b6d4', pink:'#f472b6', amber:'#fbbf24', green:'#4ade80', blue:'#3b82f6', purple:'#8b5cf6' };

function Slider({ label, name, value, onChange, min, max, step = 1, accent, displayVal }) {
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
  const [form, setForm] = useState({ brand:'Mercedes', year:2020, horsepower:250, mileage:35000 });
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState(null);
  const [apiOk,   setApiOk]   = useState(null);

  useEffect(() => {
    axios.get('http://localhost:8001/health')
      .then(() => setApiOk(true))
      .catch(() => setApiOk(false));
  }, []);

  const onChange = e => {
    const v = e.target.name === 'brand' ? e.target.value : parseFloat(e.target.value);
    setForm(f => ({ ...f, [e.target.name]: v }));
  };

  const predict = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await axios.post('http://localhost:8001/predict', form);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Cannot reach API. Start the FastAPI backend on port 8001.');
    } finally { setLoading(false); }
  }, [form]);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Enter') predict(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [predict]);

  const brand     = BRANDS[form.brand] ?? BRANDS.Mercedes;
  const basePrice = result?.predicted_price ?? brand.base;

  /* Depreciation curve */
  const dYears = [0,1,2,3,4,5].map(a => form.year + a);
  const dVals  = dYears.map(yr => Math.max(2000, Math.round(basePrice * Math.pow(0.875, yr - form.year))));

  const chartData = {
    labels: dYears.map(String),
    datasets: [{
      label:'Value ($)', data:dVals, fill:true,
      borderColor: brand.col, backgroundColor:`${brand.col}14`,
      borderWidth:2.5, tension:0.45,
      pointBackgroundColor:brand.col, pointRadius:4, pointHoverRadius:7,
    }],
  };
  const chartOpts = {
    responsive:true, maintainAspectRatio:false,
    scales:{
      x:{ grid:{color:'rgba(255,255,255,0.04)'}, ticks:{color:'rgba(255,255,255,0.4)',font:{family:'Outfit',size:11}} },
      y:{ grid:{color:'rgba(255,255,255,0.04)'}, ticks:{color:'rgba(255,255,255,0.4)',font:{family:'Outfit',size:11}, callback:v=>`$${(v/1000).toFixed(0)}k`} },
    },
    plugins:{ legend:{display:false}, tooltip:{callbacks:{label:c=>`$${c.parsed.y.toLocaleString()}`}} },
  };

  const SLIDERS = [
    { label:'Model Year',    name:'year',       min:2010, max:2026,   step:1,    accent:'cyan',   displayVal:form.year },
    { label:'Horsepower',    name:'horsepower', min:80,   max:500,    step:10,   accent:'amber',  displayVal:`${form.horsepower} HP` },
    { label:'Total Mileage', name:'mileage',    min:0,    max:200000, step:5000, accent:'purple', displayVal:`${form.mileage.toLocaleString()} mi` },
  ];

  return (
    <div style={{ background:'#050d14', minHeight:'100vh', fontFamily:"'Outfit',sans-serif", color:'#fff' }}>
      {/* Fixed Grid Background */}
      <div style={{
        position:'fixed', inset:0, zIndex:0, pointerEvents:'none',
        backgroundImage: 'linear-gradient(rgba(6,182,212,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px'
      }} />
      
      {/* Fixed Orbs */}
      {[
        { w:450,h:450, bg:'#0891b228', t:'-90px', r:'-90px', delay:'0s' },
        { w:380,h:380, bg:'#1d4ed830', b:'-90px', l:'-70px', delay:'-6s' },
      ].map((o,i) => (
        <div key={i} style={{
          position:'fixed', borderRadius:'50%', filter:'blur(100px)',
          width:o.w, height:o.h, background:o.bg,
          top:o.t, bottom:o.b, left:o.l, right:o.r,
          pointerEvents:'none', zIndex:0,
          animation:`drift 18s ease-in-out ${o.delay} infinite`,
        }} />
      ))}

      <style>{`
        @keyframes drift { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-40px) scale(1.06)} }
        @keyframes floatImg { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-16px) rotate(1deg)} }
      `}</style>

      {/* ── NAVBAR ─────────────────────────────────────────────── */}
      <nav style={{
        position:'sticky', top:0, zIndex:50, width:'100%',
        background:'rgba(5,13,20,0.8)', backdropFilter:'blur(20px)',
        borderBottom:'1px solid rgba(6,182,212,0.1)',
      }}>
        <div style={{ maxWidth:960, margin:'0 auto', padding:'16px 24px',
          display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:42,height:42, borderRadius:12, display:'flex',
              alignItems:'center', justifyContent:'center', fontSize:22,
              background:'linear-gradient(135deg,#06b6d4,#3b82f6)',
              boxShadow:'0 6px 20px rgba(6,182,212,0.35)' }}>🏎️</div>
            <div>
              <div style={{ fontWeight:900, fontSize:17, lineHeight:1.2 }}>Car Price Predictor</div>
              <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', fontWeight:700,
                textTransform:'uppercase', letterSpacing:'0.12em' }}>
                CodeAlpha · ML Price Prediction
              </div>
            </div>
          </div>
          <div style={{
            display:'flex', alignItems:'center', gap:8, padding:'6px 14px',
            borderRadius:999, fontSize:12, fontWeight:700,
            background: apiOk ? 'rgba(6,182,212,0.1)' : 'rgba(239,68,68,0.1)',
            border:`1px solid ${apiOk ? 'rgba(6,182,212,0.3)' : 'rgba(239,68,68,0.3)'}`,
            color: apiOk ? '#06b6d4' : '#f87171',
          }}>
            <span style={{ width:8,height:8, borderRadius:'50%', display:'block',
              background: apiOk ? '#22d3ee' : '#f87171',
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
            background:'rgba(6,182,212,0.1)', border:'1px solid rgba(6,182,212,0.28)',
            color:'#67e8f9', fontSize:12, fontWeight:700, letterSpacing:'0.1em',
            textTransform:'uppercase',
          }}>
            <span style={{ width:8,height:8,borderRadius:'50%',background:'#22d3ee',
              animation:'pulse 1.5s ease-in-out infinite' }} />
            CodeAlpha Data Science Internship
          </div>
          <h1 style={{ fontSize:'clamp(40px,6vw,70px)', fontWeight:900, lineHeight:1.1, marginBottom:16 }}>
            <span style={{ color:'#fff' }}>Car Price </span>
            <span style={{ background:'linear-gradient(135deg,#06b6d4,#3b82f6,#6366f1)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Prediction
            </span>
          </h1>
          <p style={{ fontSize:17, color:'rgba(255,255,255,0.4)', maxWidth:480, margin:'0 auto' }}>
            Adjust the specifications, then click <b style={{ color:'rgba(255,255,255,0.7)' }}>Estimate</b> or press <kbd style={{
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
            {/* Glow blob behind image */}
            <div style={{
              position:'absolute', width:280, height:280, borderRadius:'50%',
              background: brand.glow ?? 'rgba(6,182,212,0.2)',
              filter:'blur(60px)', pointerEvents:'none',
              transition:'background 0.8s ease',
            }} />

            <AnimatePresence mode="wait">
              {/* Idle state */}
              {!result && (
                <motion.div key="idle" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                  style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:24, textAlign:'center', position:'relative', zIndex:2 }}>
                  <img src={brand.png} alt="car logo"
                    style={{ width:140, height:140, objectFit:'contain',
                      animation:'floatImg 5s ease-in-out infinite',
                      filter:`drop-shadow(0 20px 40px ${brand.ring}66)` }}
                  />
                  <div>
                    <p style={{ color:'rgba(255,255,255,0.35)', fontSize:14 }}>
                      Estimate will appear here
                    </p>
                    <p style={{ color:'rgba(255,255,255,0.2)', fontSize:12, marginTop:6 }}>
                      Set specifications → Estimate Value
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

                  {/* Car PNG */}
                  <img src={brand.png} alt={brand.label}
                    style={{ width:100, height:100, objectFit:'contain',
                      animation:'floatImg 5s ease-in-out infinite',
                      filter:`drop-shadow(0 20px 40px ${brand.ring}88)` }}
                  />

                  {/* Brand badge */}
                  <div style={{ padding:'4px 14px', borderRadius:999, fontSize:12, fontWeight:900,
                    background:brand.grad, boxShadow:`0 6px 20px ${brand.ring}44` }}>
                    ✦ {brand.label}
                  </div>

                  {/* Big Price */}
                  <div style={{ margin:'8px 0' }}>
                    <p style={{ fontSize:10, fontWeight:800, textTransform:'uppercase', color:brand.col, letterSpacing:'0.1em' }}>
                      Estimated Market Value
                    </p>
                    <p style={{ fontSize:42, fontWeight:900, color:'#fff', textShadow:`0 0 30px ${brand.col}aa` }}>
                      ${result.predicted_price.toLocaleString()}
                    </p>
                  </div>

                  {/* Depreciation Chart */}
                  <div style={{ width:'100%', padding:'10px 0', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
                    <p style={{ fontSize:10, color:'rgba(255,255,255,0.3)', fontWeight:700, textTransform:'uppercase', marginBottom:8 }}>
                      5-Year Depreciation Forecast
                    </p>
                    <div style={{ height:120 }}>
                      <Line data={chartData} options={chartOpts} />
                    </div>
                  </div>

                  {/* Facts */}
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center' }}>
                    {brand.facts.map(f => (
                      <span key={f} style={{ fontSize:11, padding:'4px 12px', borderRadius:999,
                        fontWeight:600, background:'rgba(255,255,255,0.05)',
                        border:'1px solid rgba(255,255,255,0.1)' }}>{f}</span>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── RIGHT PANEL — Controls ─────────────────────── */}
          <div style={{ padding:'40px 36px', display:'flex', flexDirection:'column', gap:28 }}>
            <div>
              <h2 style={{ fontSize:22, fontWeight:900, marginBottom:4 }}>Specifications</h2>
              <p style={{ fontSize:13, color:'rgba(255,255,255,0.35)' }}>
                Select brand and adjust specs, then estimate
              </p>
            </div>

            {/* Brand Pills */}
            <div>
              <p style={{ fontSize:10, fontWeight:800, textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:8 }}>
                Select Manufacturer
              </p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:8 }}>
                {Object.entries(BRANDS).map(([name, cfg]) => {
                  const isActive = form.brand === name;
                  return (
                    <div key={name} onClick={() => setForm(f => ({ ...f, brand:name }))}
                      style={{
                        padding:'8px 10px', borderRadius:10, textAlign:'center',
                        fontSize:12, fontWeight:700, cursor:'pointer', transition:'all .2s',
                        background: isActive ? `${cfg.col}1a` : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${isActive ? cfg.col : 'rgba(255,255,255,0.08)'}`,
                        color: isActive ? cfg.col : 'rgba(255,255,255,0.4)',
                        boxShadow: isActive ? `0 0 12px ${cfg.col}33` : 'none',
                      }}>
                      {name}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stat chips */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              {[
                { label:'Algorithm',   val:'RF Regressor' },
                { label:'R² Score',    val:'≈ 0.957', hi:true },
              ].map(c => (
                <div key={c.label} style={{
                  background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)',
                  borderRadius:12, padding:'10px 14px', textAlign:'center',
                }}>
                  <div style={{ fontSize:9, color:'rgba(255,255,255,0.35)', fontWeight:800,
                    textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>{c.label}</div>
                  <div style={{ fontWeight:700, color: c.hi ? '#22d3ee' : '#fff', fontSize:14 }}>{c.val}</div>
                </div>
              ))}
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
                borderRadius:12, padding:'10px 14px', color:'#fca5a5', fontSize:12, fontWeight:500 }}>
                ⚠ {error}
              </div>
            )}

            {/* Estimate Button */}
            <motion.button
              whileHover={{ scale:1.03, boxShadow:'0 14px 44px rgba(6,182,212,0.65)' }}
              whileTap={{ scale:0.97 }}
              onClick={predict}
              disabled={loading}
              style={{
                width:'100%', padding:'16px 0',
                background:'linear-gradient(135deg,#06b6d4,#3b82f6,#6366f1)',
                border:'none', borderRadius:16, color:'#fff',
                fontWeight:900, fontSize:17, cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow:'0 8px 32px rgba(6,182,212,0.45), inset 0 1px 0 rgba(255,255,255,0.2)',
                display:'flex', alignItems:'center', justifyContent:'center', gap:10,
                opacity: loading ? 0.7 : 1,
                transition:'opacity .2s',
              }}>
              {loading ? (
                <>
                  <span style={{ width:20,height:20,borderRadius:'50%',display:'inline-block',
                    border:'2px solid rgba(255,255,255,0.4)',borderTopColor:'#fff',
                    animation:'spin .7s linear infinite' }} />
                  Estimating…
                </>
              ) : (
                <>💰 Estimate Value &nbsp;<span style={{ opacity:0.5, fontSize:13,fontWeight:600 }}>(↵ Enter)</span></>
              )}
            </motion.button>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
          </div>
        </motion.div>

        {/* Responsive fix for mobile */}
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
            { icon:'⚙️', title:'ML Pipeline',  desc:'ColumnTransformer with StandardScaler + OneHotEncoder' },
            { icon:'📉', title:'Depreciation Curve', desc:'AI forecasts value up to 5 years into the future' },
            { icon:'⚡', title:'< 5 ms Latency',  desc:'Pre-trained pipeline serialized with joblib + FastAPI' },
          ].map((c,i) => (
            <motion.div key={c.title} initial={{ opacity:0,y:24 }} animate={{ opacity:1,y:0 }}
              transition={{ delay:0.35+i*0.1 }}
              style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)',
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
        borderTop:'1px solid rgba(6,182,212,0.1)',
        background:'rgba(5,13,20,0.9)', backdropFilter:'blur(20px)',
        padding:'32px 24px',
      }}>
        <div style={{ maxWidth:960, margin:'0 auto', display:'flex', flexDirection:'column',
          alignItems:'center', gap:12, textAlign:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:22 }}>🏎️</span>
            <div>
              <div style={{ fontWeight:900, fontSize:15 }}>Car Price Prediction</div>
              <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)' }}>Machine Learning · Regression</div>
            </div>
          </div>
          <div>
            <p style={{ fontWeight:700, fontSize:14, color:'rgba(255,255,255,0.7)' }}>
              Built by <span style={{ color:'#22d3ee', fontWeight:900 }}>Harsh Sharma</span>
            </p>
            <p style={{ fontSize:12, color:'rgba(255,255,255,0.3)', marginTop:2 }}>
              <span style={{ color:'#3b82f6', fontWeight:800 }}>CodeAlpha</span> Data Science Internship · 2026
            </p>
          </div>
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)', width:'100%', paddingTop:14,
            display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'6px 24px',
            fontSize:11, color:'rgba(255,255,255,0.18)' }}>
            <span>Python · Scikit-learn · RandomForestRegressor</span>
            <span>FastAPI · Uvicorn</span>
            <span>React · Vite · Chart.js · Framer Motion</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
