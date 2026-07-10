import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

/* ─── Species config ─────────────────────────────────────────── */
const SPECIES = {
  setosa: {
    label:   'Iris Setosa',
    tagline: 'Arctic coastal marshes & subarctic bogs',
    facts:   ['Smallest of 3 species', 'Cool damp climates', 'Late spring bloomer'],
    grad:    'linear-gradient(135deg,#f472b6,#a855f7)',
    ring:    '#f472b6',
    glow:    '#f472b655',
    png:     '/flowers/setosa.png',
    bar:     'from-pink-500 to-purple-500',
  },
  versicolor: {
    label:   'Iris Versicolor',
    tagline: 'Wet meadows, shores & ditches',
    facts:   ['Mid-size petals', 'Violet-blue petals', 'Eastern North America'],
    grad:    'linear-gradient(135deg,#818cf8,#06b6d4)',
    ring:    '#818cf8',
    glow:    '#818cf855',
    png:     '/flowers/versicolor.png',
    bar:     'from-indigo-500 to-cyan-400',
  },
  virginica: {
    label:   'Iris Virginica',
    tagline: 'Swamps, wet woods & streamsides',
    facts:   ['Largest of 3 species', 'Deep violet hue', 'Blooms May–June'],
    grad:    'linear-gradient(135deg,#34d399,#06b6d4)',
    ring:    '#34d399',
    glow:    '#34d39955',
    png:     '/flowers/virginica.png',
    bar:     'from-emerald-400 to-cyan-400',
  },
};

const IDLE_PNG = '/flowers/versicolor.png';

/* ─── SVG Ring ───────────────────────────────────────────────── */
function Ring({ pct, color }) {
  const R = 46, C = 2 * Math.PI * R;
  const dash = C - (pct / 100) * C;
  return (
    <svg width="130" height="130" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r={R} fill="none" strokeWidth="8" stroke="rgba(255,255,255,0.07)" />
      <circle cx="50" cy="50" r={R} fill="none" strokeWidth="8"
        stroke={color} strokeLinecap="round"
        strokeDasharray={C} strokeDashoffset={dash}
        transform="rotate(-90 50 50)"
        style={{ transition:'stroke-dashoffset 1.4s cubic-bezier(.34,1.56,.64,1)',
                 filter:`drop-shadow(0 0 8px ${color})` }} />
      <text x="50" y="46" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="900" fontFamily="Outfit,sans-serif">{pct}%</text>
      <text x="50" y="61" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="Outfit,sans-serif">CONFIDENCE</text>
    </svg>
  );
}

/* ─── Slider ─────────────────────────────────────────────────── */
const ACCENTS = { cyan:'#06b6d4', pink:'#f472b6', amber:'#fbbf24', green:'#4ade80' };

function Slider({ label, name, value, onChange, min, max, step = 0.1, accent }) {
  const col = ACCENTS[accent];
  const pct = ((value - min) / (max - min)) * 100;
  const thumbClass = `thumb-${name}`;
  return (
    <div style={{ marginBottom: 4 }}>
      {/* Per-slider thumb color injection */}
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
        <span style={{ fontSize:14, fontWeight:900, fontFamily:'monospace', color:col }}>{value.toFixed(1)} cm</span>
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
  const [form, setForm] = useState({
    sepal_length: 5.8, sepal_width: 3.0, petal_length: 4.2, petal_width: 1.3,
  });
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState(null);
  const [apiOk,   setApiOk]   = useState(null);

  /* Health check */
  useEffect(() => {
    axios.get('http://localhost:8000/health')
      .then(r => setApiOk(r.data.model_loaded))
      .catch(() => setApiOk(false));
  }, []);

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: parseFloat(e.target.value) }));

  /* Predict */
  const predict = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await axios.post('http://localhost:8000/predict', form);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Cannot reach API. Start the FastAPI backend on port 8000.');
    } finally { setLoading(false); }
  }, [form]);

  /* Enter / Return key submits */
  useEffect(() => {
    const onKey = e => { if (e.key === 'Enter') predict(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [predict]);

  const sp      = result ? SPECIES[result.prediction] : null;
  const confPct = result ? Math.round(result.confidence * 100) : 0;

  const SLIDERS = [
    { label:'Sepal Length', name:'sepal_length', min:4.0, max:8.0, accent:'cyan'  },
    { label:'Sepal Width',  name:'sepal_width',  min:2.0, max:4.5, accent:'pink'  },
    { label:'Petal Length', name:'petal_length', min:1.0, max:7.0, accent:'amber' },
    { label:'Petal Width',  name:'petal_width',  min:0.1, max:2.5, accent:'green' },
  ];

  return (
    <div style={{ background:'#0c0a1a', minHeight:'100vh', fontFamily:"'Outfit',sans-serif", color:'#fff' }}>
      {/* Fixed Aurora Orbs */}
      {[
        { w:500,h:500, bg:'#7c3aed28', t:'-100px', l:'-100px', delay:'0s' },
        { w:420,h:420, bg:'#db277730', b:'-100px', r:'-100px', delay:'-6s' },
        { w:330,h:330, bg:'#06b6d428', b:'20%',    l:'15%',    delay:'-12s' },
      ].map((o,i) => (
        <div key={i} style={{
          position:'fixed', borderRadius:'50%', filter:'blur(100px)',
          width:o.w, height:o.h, background:o.bg,
          top:o.t, bottom:o.b, left:o.l, right:o.r,
          pointerEvents:'none', zIndex:0,
          animation:`drift 20s ease-in-out ${o.delay} infinite`,
        }} />
      ))}

      {/* Keyframe injection */}
      <style>{`
        @keyframes drift { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-40px) scale(1.06)} }
        @keyframes floatImg { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-16px) rotate(1deg)} }
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance:none; width:22px; height:22px; border-radius:50%;
          background:#fff; cursor:pointer;
          border:3px solid var(--tc,#a855f7);
          box-shadow:0 0 0 4px var(--tg,rgba(168,85,247,.2)),0 0 12px var(--tc,#a855f7);
        }
        input[type=range]::-webkit-slider-runnable-track { background:rgba(255,255,255,.1); height:6px; border-radius:6px; }
      `}</style>

      {/* ── NAVBAR ─────────────────────────────────────────────── */}
      <nav style={{
        position:'sticky', top:0, zIndex:50, width:'100%',
        background:'rgba(12,10,26,0.8)', backdropFilter:'blur(20px)',
        borderBottom:'1px solid rgba(255,255,255,0.07)',
      }}>
        <div style={{ maxWidth:960, margin:'0 auto', padding:'16px 24px',
          display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:42,height:42, borderRadius:12, display:'flex',
              alignItems:'center', justifyContent:'center', fontSize:22,
              background:'linear-gradient(135deg,#9333ea,#ec4899)',
              boxShadow:'0 6px 20px rgba(147,51,234,0.4)' }}>🌸</div>
            <div>
              <div style={{ fontWeight:900, fontSize:17, lineHeight:1.2 }}>Iris Intelligence</div>
              <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', fontWeight:700,
                textTransform:'uppercase', letterSpacing:'0.12em' }}>
                CodeAlpha · Classification Engine
              </div>
            </div>
          </div>
          <div style={{
            display:'flex', alignItems:'center', gap:8, padding:'6px 14px',
            borderRadius:999, fontSize:12, fontWeight:700,
            background: apiOk ? 'rgba(74,222,128,0.1)' : 'rgba(239,68,68,0.1)',
            border:`1px solid ${apiOk ? 'rgba(74,222,128,0.3)' : 'rgba(239,68,68,0.3)'}`,
            color: apiOk ? '#4ade80' : '#f87171',
          }}>
            <span style={{ width:8,height:8, borderRadius:'50%', display:'block',
              background: apiOk ? '#4ade80' : '#f87171',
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
            background:'rgba(147,51,234,0.15)', border:'1px solid rgba(147,51,234,0.35)',
            color:'#d8b4fe', fontSize:12, fontWeight:700, letterSpacing:'0.1em',
            textTransform:'uppercase',
          }}>
            <span style={{ width:8,height:8,borderRadius:'50%',background:'#a855f7',
              animation:'pulse 1.5s ease-in-out infinite' }} />
            CodeAlpha Data Science Internship
          </div>
          <h1 style={{ fontSize:'clamp(40px,6vw,70px)', fontWeight:900, lineHeight:1.1, marginBottom:16 }}>
            <span style={{ color:'#fff' }}>Iris Flower </span>
            <span style={{ background:'linear-gradient(135deg,#f472b6,#a855f7,#818cf8)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Classification
            </span>
          </h1>
          <p style={{ fontSize:17, color:'rgba(255,255,255,0.4)', maxWidth:480, margin:'0 auto' }}>
            Adjust the measurements, then click <b style={{ color:'rgba(255,255,255,0.7)' }}>Classify</b> or press <kbd style={{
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
            background:'rgba(255,255,255,0.035)',
            backdropFilter:'blur(28px)', WebkitBackdropFilter:'blur(28px)',
            border:'1px solid rgba(255,255,255,0.1)',
            boxShadow:'0 40px 100px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
            borderRadius:28, overflow:'hidden',
            display:'grid', gridTemplateColumns:'1fr 1fr',
          }}
          className="split-grid"
        >
          {/* ── LEFT PANEL — Visual / Result ─────────────────── */}
          <div style={{
            position:'relative', minHeight:520, display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center', padding:'40px 32px',
            borderRight:'1px solid rgba(255,255,255,0.06)',
            background:'rgba(0,0,0,0.15)',
          }}>
            {/* Glow blob behind image */}
            <div style={{
              position:'absolute', width:280, height:280, borderRadius:'50%',
              background: sp?.glow ?? 'rgba(168,85,247,0.25)',
              filter:'blur(60px)', pointerEvents:'none',
              transition:'background 0.8s ease',
            }} />

            <AnimatePresence mode="wait">
              {/* Idle state */}
              {!result && (
                <motion.div key="idle" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                  style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:24, textAlign:'center', position:'relative', zIndex:2 }}>
                  <img src={IDLE_PNG} alt="iris"
                    style={{ width:160, height:160, objectFit:'contain',
                      animation:'floatImg 5s ease-in-out infinite',
                      filter:'drop-shadow(0 20px 40px rgba(168,85,247,0.4))' }}
                    onError={e => { e.currentTarget.src = IDLE_PNG; }}
                  />
                  <div>
                    <p style={{ color:'rgba(255,255,255,0.35)', fontSize:14 }}>
                      Prediction will appear here
                    </p>
                    <p style={{ color:'rgba(255,255,255,0.2)', fontSize:12, marginTop:6 }}>
                      Set measurements → Classify
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Result state */}
              {result && sp && (
                <motion.div key={result.prediction}
                  initial={{ opacity:0, scale:0.88, y:20 }}
                  animate={{ opacity:1, scale:1, y:0 }}
                  exit={{ opacity:0, scale:0.9 }}
                  transition={{ type:'spring', bounce:0.4 }}
                  style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:20,
                    textAlign:'center', position:'relative', zIndex:2, width:'100%' }}>

                  {/* 3D PNG */}
                  <img src={sp.png} alt={sp.label}
                    style={{ width:150, height:150, objectFit:'contain',
                      animation:'floatImg 5s ease-in-out infinite',
                      filter:`drop-shadow(0 20px 40px ${sp.ring}88)` }}
                    onError={e => { e.currentTarget.src = IDLE_PNG; }}
                  />

                  {/* Species badge */}
                  <div style={{ padding:'6px 18px', borderRadius:999, fontSize:13, fontWeight:900,
                    background:sp.grad, boxShadow:`0 6px 20px ${sp.ring}55` }}>
                    ✦ {sp.label}
                  </div>

                  {/* Ring gauge */}
                  <Ring pct={confPct} color={sp.ring} />

                  {/* Tagline */}
                  <p style={{ fontSize:13, color:'rgba(255,255,255,0.45)', maxWidth:200 }}>{sp.tagline}</p>

                  {/* Probability bars */}
                  {result.all_probs && (
                    <div style={{ width:'100%', display:'flex', flexDirection:'column', gap:8 }}>
                      {Object.entries(result.all_probs)
                        .sort((a,b) => b[1]-a[1])
                        .map(([name, prob]) => (
                          <div key={name}>
                            <div style={{ display:'flex', justifyContent:'space-between', fontSize:11,
                              marginBottom:4, color:'rgba(255,255,255,0.5)', fontWeight:700 }}>
                              <span style={{ textTransform:'capitalize' }}>{name}</span>
                              <span>{(prob*100).toFixed(1)}%</span>
                            </div>
                            <div style={{ height:6, borderRadius:6, background:'rgba(255,255,255,0.08)' }}>
                              <motion.div
                                initial={{ width:0 }}
                                animate={{ width:`${prob*100}%` }}
                                transition={{ duration:1, delay:0.2 }}
                                style={{ height:'100%', borderRadius:6,
                                  background: SPECIES[name]?.grad ?? '#888',
                                  boxShadow:`0 0 8px ${SPECIES[name]?.ring ?? '#888'}66` }}
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  )}

                  {/* Facts */}
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center' }}>
                    {sp.facts.map(f => (
                      <span key={f} style={{ fontSize:11, padding:'4px 12px', borderRadius:999,
                        fontWeight:600, background:'rgba(255,255,255,0.07)',
                        border:'1px solid rgba(255,255,255,0.12)' }}>{f}</span>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── RIGHT PANEL — Controls ─────────────────────── */}
          <div style={{ padding:'40px 36px', display:'flex', flexDirection:'column', gap:28 }}>
            <div>
              <h2 style={{ fontSize:22, fontWeight:900, marginBottom:4 }}>Measurements</h2>
              <p style={{ fontSize:13, color:'rgba(255,255,255,0.35)' }}>
                Drag sliders or type values, then classify
              </p>
            </div>

            {/* Stat chips */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              {[
                { label:'Algorithm',   val:'Random Forest' },
                { label:'Accuracy',    val:'100.0%', hi:true },
              ].map(c => (
                <div key={c.label} style={{
                  background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.09)',
                  borderRadius:14, padding:'12px 16px', textAlign:'center',
                }}>
                  <div style={{ fontSize:10, color:'rgba(255,255,255,0.35)', fontWeight:800,
                    textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>{c.label}</div>
                  <div style={{ fontWeight:700, color: c.hi ? '#4ade80' : '#fff', fontSize:15 }}>{c.val}</div>
                </div>
              ))}
            </div>

            {/* Sliders */}
            <div style={{ display:'flex', flexDirection:'column', gap:22 }}>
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

            {/* Classify Button — type=submit, also listens for Enter via useEffect */}
            <motion.button
              whileHover={{ scale:1.03, boxShadow:'0 14px 44px rgba(147,51,234,0.65)' }}
              whileTap={{ scale:0.97 }}
              onClick={predict}
              disabled={loading}
              style={{
                width:'100%', padding:'16px 0',
                background:'linear-gradient(135deg,#9333ea,#ec4899,#ef4444)',
                border:'none', borderRadius:16, color:'#fff',
                fontWeight:900, fontSize:17, cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow:'0 8px 32px rgba(147,51,234,0.45), inset 0 1px 0 rgba(255,255,255,0.2)',
                display:'flex', alignItems:'center', justifyContent:'center', gap:10,
                opacity: loading ? 0.7 : 1,
                transition:'opacity .2s',
              }}>
              {loading ? (
                <>
                  <span style={{ width:20,height:20,borderRadius:'50%',display:'inline-block',
                    border:'2px solid rgba(255,255,255,0.4)',borderTopColor:'#fff',
                    animation:'spin .7s linear infinite' }} />
                  Analysing…
                </>
              ) : (
                <>🔬 Classify Flower &nbsp;<span style={{ opacity:0.5, fontSize:13,fontWeight:600 }}>(↵ Enter)</span></>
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
            { icon:'🧠', title:'Random Forest',  desc:'100 decision-tree ensemble for robust classification' },
            { icon:'📊', title:'100% Test Accuracy', desc:'Validated on 30-sample held-out UCI Iris test set' },
            { icon:'⚡', title:'< 5 ms Latency',  desc:'FastAPI + joblib inference — instant predictions' },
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
        borderTop:'1px solid rgba(255,255,255,0.06)',
        background:'rgba(12,10,26,0.85)', backdropFilter:'blur(20px)',
        padding:'32px 24px',
      }}>
        <div style={{ maxWidth:960, margin:'0 auto', display:'flex', flexDirection:'column',
          alignItems:'center', gap:12, textAlign:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:22 }}>🌸</span>
            <div>
              <div style={{ fontWeight:900, fontSize:15 }}>Iris Flower Classification</div>
              <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)' }}>Data Science · Machine Learning</div>
            </div>
          </div>
          <div>
            <p style={{ fontWeight:700, fontSize:14, color:'rgba(255,255,255,0.7)' }}>
              Built by <span style={{ color:'#c084fc', fontWeight:900 }}>Harsh Sharma</span>
            </p>
            <p style={{ fontSize:12, color:'rgba(255,255,255,0.3)', marginTop:2 }}>
              <span style={{ color:'#f472b6', fontWeight:800 }}>CodeAlpha</span> Data Science Internship · 2026
            </p>
          </div>
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)', width:'100%', paddingTop:14,
            display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'6px 24px',
            fontSize:11, color:'rgba(255,255,255,0.18)' }}>
            <span>Python · Scikit-learn · Pandas</span>
            <span>FastAPI · Uvicorn · Joblib</span>
            <span>React · Vite · Framer Motion · TailwindCSS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
