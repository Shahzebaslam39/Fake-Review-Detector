'use client'
import { useState, useRef } from 'react'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// ── Design System ──────────────────────────────────────────
const C = {
  // 6 green-to-blue gradient colors (exact from palette)
  c1: '#2AF599',  // bright green
  c2: '#23E4AD',  // green-teal
  c3: '#1BD8BC',  // teal
  c4: '#13C9CC',  // teal-cyan
  c5: '#0FBED9',  // cyan-blue
  c6: '#08B4E6',  // bright blue

  // Mapped roles
  blue:   '#08B4E6',  // primary — bright blue (darkest)
  blight: '#0FBED9',  // hover
  bdark:  '#0A4A5A',  // dark navy for nav/sidebar
  black:  '#0A2A35',  // deep dark text
  slate:  '#0D3D4A',  // secondary dark
  gray:   '#5BA8B8',  // muted text
  lgray:  '#F0FDFB',  // light bg (green-blue tinted)
  border: '#A8EDE0',  // border (teal tinted)
  white:  '#FFFFFF',
  red:    '#DC2626',
  green:  '#2AF599',  // use palette green for success
  amber:  '#D97706',
}

// ── SVG Icons (professional, no emojis) ───────────────────
const Icon = ({ name, size=16, color='currentColor' }) => {
  const icons = {
    search:   <><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></>,
    home:     <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    file:     <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></>,
    upload:   <><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></>,
    globe:    <><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>,
    chart:    <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
    clock:    <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    help:     <><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
    check:    <><polyline points="20 6 9 17 4 12"/></>,
    x:        <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    alert:    <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
    download: <><polyline points="8 17 12 21 16 17"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.88 18.09A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.29"/></>,
    trash:    <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
    menu:     <><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>,
    link:     <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></>,
    shield:   <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

// ── Shared Components ──────────────────────────────────────
function Card({ children, style={} }) {
  return <div style={{ background:C.white, borderRadius:10, padding:'20px 24px',
    border:`1px solid ${C.border}`, boxShadow:'0 1px 3px rgba(0,0,0,.06)', ...style }}>
    {children}
  </div>
}

function Btn({ onClick, disabled, children, variant='primary', full=false }) {
  const styles = {
    primary:  { bg:'#08B4E6', color:'#FFFFFF', border:'none' },
    outline:  { bg:'transparent', color:'#08B4E6', border:'1.5px solid #08B4E6' },
    ghost:    { bg:'transparent', color:C.gray, border:`1.5px solid ${C.border}` },
    danger:   { bg:C.red,   color:C.white,  border:'none' },
  }
  const s = styles[variant] || styles.primary
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ padding:'9px 22px', background:disabled?C.border:s.bg,
        color:disabled?C.gray:s.color, border:disabled?'none':s.border,
        borderRadius:8, fontWeight:600, fontSize:13,
        cursor:disabled?'not-allowed':'pointer', fontFamily:'Inter,sans-serif',
        display:'inline-flex', alignItems:'center', gap:7,
        width:full?'100%':'auto', justifyContent:full?'center':'flex-start',
        boxShadow:disabled?'none':'0 1px 2px rgba(0,0,0,.08)',
        transition:'all .15s' }}>
      {children}
    </button>
  )
}

function Badge({ fake }) {
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5,
      padding:'4px 12px', borderRadius:6, fontSize:12, fontWeight:700,
      background:fake?'#FEF2F2':'#F0FDF4',
      color:fake?'#B91C1C':'#15803D',
      border:`1px solid ${fake?'#FECACA':'#BBF7D0'}` }}>
      <Icon name={fake?'x':'check'} size={11} color={fake?'#B91C1C':'#15803D'} />
      {fake ? 'FAKE' : 'LEGITIMATE'}
    </span>
  )
}

function InfoBox({ children, type='info' }) {
  const styles = {
    info:    { bg:'#F0FDFB', bdr:'#08B4E6', text:'#0A2A35', border:'#A8EDE0' },
    warning: { bg:'#FFFBEB', bdr:C.amber, text:'#78350F', border:'#FDE68A' },
    success: { bg:'#F0FDF4', bdr:C.green, text:'#14532D', border:'#BBF7D0' },
  }
  const s = styles[type]
  return (
    <div style={{ background:s.bg, border:`1px solid ${s.border}`,
      borderLeft:`3px solid ${s.bdr}`, borderRadius:8, padding:'10px 14px',
      marginBottom:16, fontSize:13, color:s.text, lineHeight:1.7 }}>
      {children}
    </div>
  )
}

function ErrBox({ msg }) {
  return msg ? (
    <div style={{ display:'flex', alignItems:'flex-start', gap:8,
      background:'#FEF2F2', border:`1px solid #FECACA`,
      borderRadius:8, padding:'10px 14px', marginTop:10,
      fontSize:13, color:'#B91C1C' }}>
      <Icon name="alert" size={14} color="#B91C1C" />
      <span>{msg}</span>
    </div>
  ) : null
}

function StatCard({ label, value, color, icon }) {
  return (
    <Card style={{ display:'flex', alignItems:'center', gap:14 }}>
      <div style={{ width:40, height:40, borderRadius:9, flexShrink:0,
        background:`${color}15`, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <Icon name={icon} size={18} color={color} />
      </div>
      <div>
        <div style={{ fontSize:10, fontWeight:600, color:C.gray,
          textTransform:'uppercase', letterSpacing:'.06em', marginBottom:3 }}>{label}</div>
        <div style={{ fontSize:24, fontWeight:800, color, lineHeight:1 }}>{value}</div>
      </div>
    </Card>
  )
}

function SignalBar({ label, value, max, note }) {
  const pct = Math.min((value/Math.max(max,0.001))*100, 100)
  return (
    <div style={{ marginBottom:11 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
        fontSize:12, marginBottom:5 }}>
        <span style={{ color:C.slate, fontWeight:500 }}>{label}</span>
        <span style={{ fontWeight:700, color:C.blue, fontSize:12 }}>
          {typeof value==='number' ? value.toFixed(1) : value}
          {note && <span style={{ color:C.gray, fontWeight:400, marginLeft:4 }}>{note}</span>}
        </span>
      </div>
      <div style={{ background:C.border, borderRadius:99, height:5, overflow:'hidden' }}>
        <div style={{ width:`${pct}%`, height:'100%', borderRadius:99,
          background:'linear-gradient(90deg,#2AF599,#13C9CC,#08B4E6)',
          transition:'width .5s ease' }} />
      </div>
    </div>
  )
}

function SummaryBanner({ data }) {
  const fp  = data.fake_rate
  const col = fp>50 ? C.red : fp>20 ? C.amber : C.green
  return <>
    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:16 }}>
      <StatCard label="Total Scanned" value={data.total}        color={C.blue}  icon="shield" />
      <StatCard label="Fake Found"    value={data.fake_count}   color={C.red}   icon="alert"  />
      <StatCard label="Legitimate"    value={data.legit_count}  color={C.green} icon="check"  />
      <StatCard label="Fake Rate"     value={`${fp}%`}          color={C.amber} icon="chart"  />
    </div>
    <div style={{ background:fp>50?'#FEF2F2':fp>20?'#FFFBEB':'#F0FDF4',
      border:`1px solid ${fp>50?'#FECACA':fp>20?'#FDE68A':'#BBF7D0'}`,
      borderRadius:8, padding:'11px 16px', marginBottom:12,
      fontSize:13, fontWeight:600, color:col,
      display:'flex', alignItems:'center', gap:8 }}>
      <Icon name={fp>20?'alert':'check'} size={14} color={col} />
      {data.summary} — {fp}% of reviews flagged as fake
    </div>
    <div style={{ background:C.border, borderRadius:99, height:6, marginBottom:16 }}>
      <div style={{ width:`${fp}%`, height:'100%', borderRadius:99,
        background:`linear-gradient(90deg,${col},${col}cc)`, transition:'width .5s' }} />
    </div>
  </>
}

function ResultRow({ r, i, total }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'44px 1fr auto',
      gap:12, padding:'12px 16px', alignItems:'center',
      borderBottom:i<total-1?`1px solid ${C.lgray}`:'none',
      borderLeft:`3px solid ${r.is_fake?C.red:C.green}`,
      transition:'background .12s' }}
      onMouseOver={e=>e.currentTarget.style.background=C.lgray}
      onMouseOut={e=>e.currentTarget.style.background=C.white}>
      <div style={{ fontSize:11, color:'#94A3B8', textAlign:'center', fontWeight:600 }}>
        {String(r.index).padStart(2,'0')}
      </div>
      <div>
        <div style={{ fontSize:13, color:C.slate, marginBottom:3, lineHeight:1.5 }}>
          {r.text_preview}
        </div>
        <div style={{ fontSize:11, color:'#94A3B8', display:'flex', gap:10 }}>
          <span>Confidence: {r.confidence}%</span>
          <span>·</span>
          <span>Tone: {r.sentiment?.label||r.sentiment}</span>
          <span>·</span>
          <span>Risk: {r.risk_score}/100</span>
        </div>
      </div>
      <Badge fake={r.is_fake} />
    </div>
  )
}

// CSV parser — handles commas inside quoted fields
function parseCSVLine(line) {
  const cells=[]; let cur='', inQ=false
  for (let i=0;i<line.length;i++) {
    const ch=line[i]
    if (ch==='"'){ inQ=!inQ }
    else if (ch===',' && !inQ){ cells.push(cur.trim()); cur='' }
    else { cur+=ch }
  }
  cells.push(cur.trim()); return cells
}

function extractFromCSV(content) {
  const lines = content.split('\n').filter(l=>l.trim())
  if (lines.length<2) return {reviews:[],col:''}
  const header = parseCSVLine(lines[0]).map(c=>c.replace(/"/g,'').toLowerCase().trim())
  const known  = ['review_text','body','review','text','comment','content','description']
  let idx = header.findIndex(c=>known.includes(c))
  if (idx===-1) {
    const samples = lines.slice(1,6).map(l=>parseCSVLine(l))
    const avgs = header.map((_,i)=>samples.reduce((s,r)=>s+(r[i]||'').length,0)/samples.length)
    idx = avgs.indexOf(Math.max(...avgs))
  }
  const reviews = lines.slice(1)
    .map(l=>(parseCSVLine(l)[idx]||'').replace(/^"|"$/g,'').trim())
    .filter(r=>r.length>5)
  return {reviews, col:header[idx]||''}
}

async function callAPI(endpoint, body) {
  const res = await fetch(`${API}${endpoint}`, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify(body)
  })
  if (!res.ok) {
    const e = await res.json().catch(()=>({}))
    throw new Error(e.detail || `Server error ${res.status}`)
  }
  return res.json()
}

// ══════════════════════════════════════════════════════════
//   PAGE: DASHBOARD
// ══════════════════════════════════════════════════════════
function Dashboard({ history }) {
  const total = history.length
  const fakes = history.filter(h=>h.is_fake).length
  const fp    = total ? Math.round(fakes/total*100) : 0

  return <div>
    <div style={{ marginBottom:28 }}>
      <h1 style={{ fontSize:22, fontWeight:800, color:C.black, marginBottom:3 }}>Dashboard</h1>
      <p style={{ color:C.gray, fontSize:13 }}>Welcome to Review Analyzer — AI-powered fake review detection.</p>
    </div>

    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
      <StatCard label="Total Checked" value={total}              color={C.blue}  icon="shield" />
      <StatCard label="Fake Found"    value={fakes}              color={C.red}   icon="alert"  />
      <StatCard label="Legitimate"    value={total-fakes}        color={C.green} icon="check"  />
      <StatCard label="Fake Rate"     value={total?`${fp}%`:'—'} color={C.amber} icon="chart"  />
    </div>

    {/* Hero */}
    <div style={{ background:`linear-gradient(135deg,${C.bdark} 0%,${C.blue} 100%)`,
      borderRadius:12, padding:'2rem 2.5rem', marginBottom:20,
      display:'grid', gridTemplateColumns:'1fr auto', gap:24, alignItems:'center' }}>
      <div>
        <div style={{ fontSize:10, fontWeight:700, color:'rgba(255,255,255,.45)',
          textTransform:'uppercase', letterSpacing:'.12em', marginBottom:10 }}>
          AI-Powered · Real-Time · Instant Results
        </div>
        <h2 style={{ fontSize:26, fontWeight:900, color:C.white, lineHeight:1.2, marginBottom:10 }}>
          Is This Review Real or Fake?
        </h2>
        <p style={{ fontSize:13, color:'rgba(255,255,255,.65)', lineHeight:1.75, maxWidth:420 }}>
          Our AI analyses any product review in under a second and tells you
          whether it looks genuine or suspicious — so you can shop smarter.
        </p>
      </div>
      <div style={{ background:'rgba(255,255,255,.08)', borderRadius:10,
        padding:'1.2rem 1.8rem', textAlign:'center',
        border:'1px solid rgba(255,255,255,.12)' }}>
        <Icon name="shield" size={32} color="rgba(255,255,255,.7)" />
        <div style={{ fontSize:11, color:'rgba(255,255,255,.5)', marginTop:8,
          fontWeight:600, letterSpacing:'.06em', textTransform:'uppercase' }}>
          AI Active
        </div>
      </div>
    </div>

    {/* Feature cards */}
    <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:20 }}>
      {[
        ['search', 'Check a Review',     '#08B4E6',  '#F0FDFB', '#A8EDE0',
          'Paste any review and get an instant verdict with confidence score and signal breakdown.'],
        ['upload', 'Upload & Scan File', '#2AF599', '#F0FDFB', '#A8EDE0',
          'Upload a CSV or TXT file and scan all reviews at once. Download results as a spreadsheet.'],
        ['globe',  'Scan Website',       '#13C9CC', '#F0FDFB', '#A8EDE0',
          'Enter any website URL and we will attempt to extract and analyse the reviews automatically.'],
      ].map(([ico,title,col,bg,bdr,desc]) => (
        <div key={title} style={{ background:bg, border:`1px solid ${bdr}`,
          borderRadius:10, padding:'1.2rem 1.4rem' }}>
          <div style={{ marginBottom:10 }}>
            <Icon name={ico} size={20} color={col} />
          </div>
          <div style={{ fontSize:13, fontWeight:700, color:C.black, marginBottom:5 }}>{title}</div>
          <div style={{ fontSize:12, color:C.gray, lineHeight:1.65 }}>{desc}</div>
        </div>
      ))}
    </div>

    {/* How it works */}
    <Card>
      <div style={{ fontWeight:700, color:C.black, fontSize:14, marginBottom:16 }}>How It Works</div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
        {[
          ['1',C.blue,'Submit a Review','Paste text, upload a file, or enter a URL.'],
          ['2',C.blue,'AI Reads It','We analyse language, tone, and writing patterns.'],
          ['3',C.blue,'Check 8 Signals','We look at patterns research shows separate real from fake.'],
          ['4',C.blue,'Get Your Result','Fake or Legitimate with confidence score.'],
        ].map(([n,col,t,d]) => (
          <div key={n} style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
            <div style={{ width:28, height:28, borderRadius:7, background:`${col}15`,
              color:col, fontSize:13, fontWeight:800, flexShrink:0,
              display:'flex', alignItems:'center', justifyContent:'center',
              border:`1px solid ${col}30` }}>{n}</div>
            <div>
              <div style={{ fontSize:12, fontWeight:700, color:C.black, marginBottom:3 }}>{t}</div>
              <div style={{ fontSize:11, color:C.gray, lineHeight:1.6 }}>{d}</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  </div>
}

// ══════════════════════════════════════════════════════════
//   PAGE: SINGLE REVIEW
// ══════════════════════════════════════════════════════════
function SingleReview({ onResult }) {
  const [review,  setReview]  = useState('')
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function check() {
    if (!review.trim())         { setError('Please paste a review first.'); return }
    if (review.trim().length<10){ setError('Review is too short.'); return }
    setLoading(true); setError(''); setResult(null)
    try {
      const data = await callAPI('/analyze', {text:review.trim()})
      setResult(data); onResult(data)
    } catch(e) {
      setError(e.message + '. Make sure the API is running: python -m uvicorn main:app --reload --port 8000')
    }
    setLoading(false)
  }

  const riskCol = s => s<40?C.green:s<70?C.amber:C.red

  return <div>
    <div style={{ marginBottom:24 }}>
      <h1 style={{ fontSize:22, fontWeight:800, color:C.black, marginBottom:3 }}>Check a Review</h1>
      <p style={{ color:C.gray, fontSize:13 }}>Paste any product review — get instant fake or legitimate verdict.</p>
    </div>

    <InfoBox>
      <strong>How to use:</strong> Copy any review from Amazon, Google, Trustpilot or anywhere,
      paste it below and click <strong>Analyze Review</strong>. Results appear instantly.
    </InfoBox>

    <Card style={{ marginBottom:20 }}>
      <label style={{ fontSize:11, fontWeight:700, color:C.black, display:'block',
        marginBottom:8, textTransform:'uppercase', letterSpacing:'.06em' }}>
        Review Text
      </label>
      <textarea value={review} onChange={e=>setReview(e.target.value)}
        placeholder={"Paste the review here...\n\n\"This product is absolutely amazing!!! Best purchase I ever made. Totally changed my life!!!\""}
        style={{ width:'100%', height:140, padding:'10px 14px', borderRadius:8,
          border:`1.5px solid ${C.border}`, fontSize:13, color:C.slate,
          resize:'vertical', outline:'none', fontFamily:'Inter,sans-serif',
          boxSizing:'border-box', lineHeight:1.65, transition:'border-color .15s' }}
        onFocus={e=>e.target.style.borderColor=C.blue}
        onBlur={e=>e.target.style.borderColor=C.border} />
      <ErrBox msg={error} />
      <div style={{ marginTop:14, display:'flex', gap:8 }}>
        <Btn onClick={check} disabled={loading}>
          <Icon name="search" size={14} color={C.white} />
          {loading ? 'Analyzing...' : 'Analyze Review'}
        </Btn>
        {result && <Btn onClick={()=>{setResult(null);setReview('')}} variant="ghost">
          Clear
        </Btn>}
      </div>
    </Card>

    {result && (() => {
      const fake=result.is_fake
      return <div>
        {/* Verdict */}
        <div style={{ background:fake?'#FEF2F2':'#F0FDF4',
          border:`1.5px solid ${fake?'#FECACA':'#BBF7D0'}`,
          borderRadius:10, padding:'18px 22px', marginBottom:16,
          display:'grid', gridTemplateColumns:'auto 1fr auto',
          gap:14, alignItems:'center' }}>
          <div style={{ width:40, height:40, borderRadius:10,
            background:fake?'#FEE2E2':'#DCFCE7',
            display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Icon name={fake?'alert':'check'} size={20} color={fake?C.red:C.green} />
          </div>
          <div>
            <div style={{ fontSize:16, fontWeight:800, marginBottom:4,
              color:fake?'#B91C1C':'#15803D' }}>
              This review looks {fake?'FAKE':'LEGITIMATE'}
            </div>
            <div style={{ fontSize:13, color:'#374151', lineHeight:1.65 }}>
              {fake
                ? 'Our AI detected patterns commonly found in fake reviews — exaggerated language, unusual writing style, or suspicious emotional cues. Treat this with extra caution.'
                : 'Our AI did not detect strong signs of deception. This appears to be from a genuine customer based on its language and tone.'}
            </div>
          </div>
          <Badge fake={fake} />
        </div>

        {/* Confidence */}
        <div style={{ marginBottom:20 }}>
          <div style={{ display:'flex', justifyContent:'space-between',
            fontSize:12, color:C.gray, marginBottom:5 }}>
            <span style={{ fontWeight:500 }}>AI Confidence</span>
            <span style={{ fontWeight:700, color:C.blue }}>{result.confidence}%</span>
          </div>
          <div style={{ background:C.border, borderRadius:99, height:6 }}>
            <div style={{ width:`${result.confidence||0}%`, height:'100%', borderRadius:99,
              background:`linear-gradient(90deg,${fake?C.red:C.green},${fake?'#EF4444':'#22C55E'})` }} />
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1.4fr 1fr', gap:16 }}>
          {/* Signals */}
          <Card>
            <div style={{ display:'flex', alignItems:'center', gap:8,
              fontWeight:700, color:C.black, marginBottom:14, fontSize:14 }}>
              <Icon name="chart" size={16} color={C.blue} />
              Detection Signals
            </div>
            <SignalBar label="Emotional Word Usage"  value={result.signals.emotional_words}    max={30}  note="%" />
            <SignalBar label="I / Me / My Usage"     value={result.signals.first_person}       max={25}  note="%" />
            <SignalBar label="Exclamation Marks"     value={result.signals.exclamation_marks}  max={10}      />
            <SignalBar label="ALL CAPS Usage"        value={result.signals.caps_ratio}         max={18}  note="%" />
            <SignalBar label="Word Variety"          value={result.signals.word_variety*100}   max={100} note="%" />
            <InfoBox type="warning">
              Fake reviews often overuse emotional words and exclamation marks,
              and repeat the same phrases to manipulate readers.
            </InfoBox>
          </Card>

          {/* Risk + Stats */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <Card>
              <div style={{ display:'flex', alignItems:'center', gap:8,
                fontWeight:700, color:C.black, marginBottom:12, fontSize:14 }}>
                <Icon name="shield" size={16} color={C.blue} />
                Risk Score
              </div>
              <div style={{ textAlign:'center', padding:'8px 0' }}>
                <div style={{ fontSize:56, fontWeight:900, lineHeight:1,
                  color:riskCol(result.risk_score) }}>{result.risk_score}</div>
                <div style={{ fontSize:11, color:C.gray, marginTop:4,
                  textTransform:'uppercase', letterSpacing:'.06em' }}>out of 100</div>
                <div style={{ display:'inline-flex', alignItems:'center', gap:5,
                  marginTop:8, padding:'4px 12px', borderRadius:6, fontSize:11, fontWeight:700,
                  letterSpacing:'.04em', textTransform:'uppercase',
                  background:result.risk_level==='Low'?'#DCFCE7':result.risk_level==='Medium'?'#FEF3C7':'#FEE2E2',
                  color:riskCol(result.risk_score) }}>
                  {result.risk_level} RISK
                </div>
              </div>
            </Card>

            <Card>
              <div style={{ fontWeight:700, color:C.black, marginBottom:10, fontSize:13 }}>
                Summary
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
                {[['Sentiment',result.sentiment.label],
                  ['Words',result.signals.word_count],
                  ['Polarity',result.sentiment.polarity],
                  ['Subjectivity',result.sentiment.subjectivity]
                ].map(([l,v])=>(
                  <div key={l} style={{ background:C.lgray, borderRadius:7,
                    padding:'7px 10px', border:`1px solid ${C.border}` }}>
                    <div style={{ fontSize:9, color:C.gray, marginBottom:2,
                      textTransform:'uppercase', letterSpacing:'.06em', fontWeight:600 }}>{l}</div>
                    <div style={{ fontSize:13, fontWeight:700, color:C.black }}>{v}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        <Card style={{ marginTop:14, background:C.lgray }}>
          <div style={{ fontSize:9, fontWeight:700, color:C.gray, textTransform:'uppercase',
            letterSpacing:'.08em', marginBottom:7 }}>Review Analyzed</div>
          <div style={{ fontSize:13, color:C.slate, lineHeight:1.7 }}>{review}</div>
        </Card>
      </div>
    })()}
  </div>
}

// ══════════════════════════════════════════════════════════
//   PAGE: BATCH SCAN
// ══════════════════════════════════════════════════════════
function BatchScan({ onResults }) {
  const [file,    setFile]    = useState(null)
  const [reviews, setReviews] = useState([])
  const [colName, setColName] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [filter,  setFilter]  = useState('All')
  const fileRef = useRef()

  async function handleFile(f) {
    setFile(f); setError(''); setReviews([]); setResults(null); setColName('')
    try {
      const content = await f.text()
      if (f.name.toLowerCase().endsWith('.txt')) {
        const lines = content.split('\n').map(l=>l.trim()).filter(l=>l.length>5)
        setReviews(lines); setColName('text file')
      } else {
        const {reviews:extracted, col} = extractFromCSV(content)
        if (!extracted.length) {
          setError('No reviews found. Make sure your CSV has a column named review_text, body, or review.')
          return
        }
        setReviews(extracted); setColName(col)
      }
    } catch(e) { setError('Could not read file: '+e.message) }
  }

  async function runScan() {
    if (!reviews.length){ setError('Please upload a file first.'); return }
    setLoading(true); setError(''); setResults(null)
    try {
      const data = await callAPI('/batch', {reviews})
      setResults(data); onResults(data.results)
    } catch(e) {
      setError(e.message+'. Make sure API is running: python -m uvicorn main:app --reload --port 8000')
    }
    setLoading(false)
  }

  function downloadCSV() {
    if (!results) return
    const hdr  = 'Index,Verdict,Confidence,Risk Score,Risk Level,Sentiment,Text\n'
    const rows = results.results.map(r=>
      `${r.index},${r.verdict},${r.confidence},${r.risk_score},${r.risk_level},${r.sentiment?.label||''},"${(r.text_preview||'').replace(/"/g,"'")}"`
    ).join('\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([hdr+rows],{type:'text/csv'}))
    a.download='review_results.csv'; a.click()
  }

  const displayed = results ? results.results.filter(r=>
    filter==='All'?true:filter==='Fake only'?r.is_fake:!r.is_fake
  ) : []

  return <div>
    <div style={{ marginBottom:24 }}>
      <h1 style={{ fontSize:22, fontWeight:800, color:C.black, marginBottom:3 }}>Upload &amp; Scan File</h1>
      <p style={{ color:C.gray, fontSize:13 }}>Upload a CSV or TXT file and scan all reviews at once.</p>
    </div>

    <InfoBox>
      <strong>CSV:</strong> must have a column named <strong>review_text</strong>, <strong>body</strong>, or <strong>review</strong>.<br/>
      <strong>TXT:</strong> one review per line. Upload the file then click <strong>Run Scan</strong>.
    </InfoBox>

    <Card style={{ marginBottom:16 }}>
      <div onClick={()=>fileRef.current.click()}
        style={{ border:`2px dashed ${C.border}`, borderRadius:8,
          padding:'28px', textAlign:'center', cursor:'pointer',
          background:C.lgray, marginBottom:12, transition:'all .2s' }}
        onMouseOver={e=>{e.currentTarget.style.borderColor='#08B4E6';e.currentTarget.style.background='#F0FDFB'}}
        onMouseOut={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.lgray}}>
        <div style={{ marginBottom:8, display:'flex', justifyContent:'center' }}>
          <Icon name="upload" size={24} color={C.blue} />
        </div>
        <div style={{ fontSize:13, fontWeight:700, color:C.black, marginBottom:3 }}>
          {file ? file.name : 'Click to upload CSV or TXT file'}
        </div>
        <div style={{ fontSize:11, color:C.gray }}>Supports .csv and .txt</div>
        <input ref={fileRef} type="file" accept=".csv,.txt"
          style={{ display:'none' }}
          onChange={e=>{if(e.target.files[0])handleFile(e.target.files[0])}} />
      </div>

      {reviews.length>0 && (
        <div style={{ display:'flex', alignItems:'center', gap:7,
          background:'#F0FDF4', border:`1px solid #BBF7D0`,
          borderRadius:7, padding:'7px 12px', marginBottom:12,
          fontSize:12, color:'#15803D', fontWeight:600 }}>
          <Icon name="check" size={13} color="#15803D" />
          {reviews.length} reviews ready from column &ldquo;{colName}&rdquo;
        </div>
      )}

      {reviews.length>0 && (
        <div style={{ marginBottom:12 }}>
          <select value={filter} onChange={e=>setFilter(e.target.value)}
            style={{ padding:'7px 12px', borderRadius:7, border:`1px solid ${C.border}`,
              fontSize:12, color:C.slate, background:C.white, fontFamily:'Inter,sans-serif',
              outline:'none' }}>
            <option>All</option>
            <option>Fake only</option>
            <option>Legit only</option>
          </select>
        </div>
      )}

      <ErrBox msg={error} />

      <div style={{ marginTop:12 }}>
        <Btn onClick={runScan} disabled={loading||reviews.length===0}>
          <Icon name="search" size={14} color={C.white} />
          {loading ? `Scanning ${reviews.length} reviews...` : `Run Scan (${reviews.length} reviews)`}
        </Btn>
      </div>
    </Card>

    {results && <>
      <SummaryBanner data={results} />
      <div style={{ marginBottom:14 }}>
        <Btn onClick={downloadCSV} variant="outline">
          <Icon name="download" size={14} color={C.blue} />
          Download Results CSV
        </Btn>
      </div>
      <Card style={{ padding:0, overflow:'hidden' }}>
        {displayed.slice(0,200).map((r,i)=><ResultRow key={i} r={r} i={i} total={Math.min(displayed.length,200)} />)}
        {displayed.length>200 && (
          <div style={{ padding:'12px 16px', fontSize:12, color:C.gray, textAlign:'center', background:C.lgray }}>
            Showing 200 of {displayed.length} — download CSV for full list.
          </div>
        )}
      </Card>
    </>}
  </div>
}

// ══════════════════════════════════════════════════════════
//   PAGE: WEBSITE SCAN (URL only)
// ══════════════════════════════════════════════════════════
function WebsiteScan({ onResults }) {
  const [url,     setUrl]     = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function scan() {
    if (!url.trim()) { setError('Please enter a URL.'); return }
    if (!url.startsWith('http')) { setError('Please enter a full URL starting with https://'); return }
    setLoading(true); setError(''); setResults(null)
    try {
      const data = await callAPI('/scan-url', {url:url.trim()})
      setResults(data); onResults(data.results)
    } catch(e) {
      setError(e.message)
    }
    setLoading(false)
  }

  return <div>
    <div style={{ marginBottom:24 }}>
      <h1 style={{ fontSize:22, fontWeight:800, color:C.black, marginBottom:3 }}>Scan Website Reviews</h1>
      <p style={{ color:C.gray, fontSize:13 }}>
        Enter any product or review page URL and we will extract and analyse the reviews automatically.
      </p>
    </div>

    <InfoBox>
      <strong>How it works:</strong> Paste any URL from Trustpilot, Amazon, Google Reviews, or any
      review page. Our server will fetch the page and extract all review text automatically.<br/><br/>
      <strong>Note:</strong> Some websites block automated access. If the scan fails,
      copy the reviews manually and use the <strong>Upload &amp; Scan File</strong> page instead.
    </InfoBox>

    <Card style={{ marginBottom:20 }}>
      <label style={{ fontSize:11, fontWeight:700, color:C.black, display:'block',
        marginBottom:8, textTransform:'uppercase', letterSpacing:'.06em' }}>
        Website URL
      </label>
      <div style={{ display:'flex', gap:8 }}>
        <div style={{ flex:1, position:'relative' }}>
          <div style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)' }}>
            <Icon name="link" size={14} color={C.gray} />
          </div>
          <input value={url} onChange={e=>setUrl(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&scan()}
            placeholder="https://www.trustpilot.com/review/example.com"
            style={{ width:'100%', padding:'10px 14px 10px 36px', borderRadius:8,
              border:`1.5px solid ${C.border}`, fontSize:13, color:C.slate,
              outline:'none', fontFamily:'Inter,sans-serif', boxSizing:'border-box',
              transition:'border-color .15s' }}
            onFocus={e=>e.target.style.borderColor=C.blue}
            onBlur={e=>e.target.style.borderColor=C.border} />
        </div>
        <Btn onClick={scan} disabled={loading||!url.trim()}>
          <Icon name="search" size={14} color={C.white} />
          {loading ? 'Scanning...' : 'Scan URL'}
        </Btn>
      </div>

      <ErrBox msg={error} />

      {loading && (
        <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:12,
          fontSize:12, color:C.blue }}>
          <div style={{ width:12, height:12, border:`2px solid ${C.blue}`,
            borderTop:'2px solid transparent', borderRadius:'50%',
            animation:'spin 1s linear infinite' }} />
          Fetching and analysing reviews from the URL...
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      )}
    </Card>

    {/* Example URLs */}
    <Card style={{ marginBottom:16 }}>
      <div style={{ fontWeight:700, color:C.black, fontSize:13, marginBottom:12 }}>
        Example URLs to try
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
        {[
          'https://www.trustpilot.com/review/amazon.com',
          'https://www.trustpilot.com/review/apple.com',
          'https://www.trustpilot.com/review/ebay.com',
        ].map(u=>(
          <button key={u} onClick={()=>setUrl(u)}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 12px',
              background:C.lgray, border:`1px solid ${C.border}`, borderRadius:7,
              cursor:'pointer', textAlign:'left', fontFamily:'Inter,sans-serif',
              fontSize:12, color:C.blue, fontWeight:500, transition:'all .12s' }}
            onMouseOver={e=>e.currentTarget.style.background='#F0FDFB'}
            onMouseOut={e=>e.currentTarget.style.background=C.lgray}>
            <Icon name="link" size={12} color={C.blue} />
            {u}
          </button>
        ))}
      </div>
    </Card>

    {results && <>
      <SummaryBanner data={results} />
      <Card style={{ padding:0, overflow:'hidden' }}>
        {results.results.length===0 ? (
          <div style={{ padding:'2rem', textAlign:'center', color:C.gray, fontSize:13 }}>
            No reviews extracted from this URL.
          </div>
        ) : results.results.map((r,i)=>(
          <ResultRow key={i} r={r} i={i} total={results.results.length} />
        ))}
      </Card>
    </>}
  </div>
}

// ══════════════════════════════════════════════════════════
//   PAGE: HISTORY
// ══════════════════════════════════════════════════════════
function History({ history, onClear }) {
  return <div>
    <div style={{ marginBottom:24 }}>
      <h1 style={{ fontSize:22, fontWeight:800, color:C.black, marginBottom:3 }}>History</h1>
      <p style={{ color:C.gray, fontSize:13 }}>Every review checked this session with results.</p>
    </div>

    {!history.length ? (
      <Card style={{ textAlign:'center', padding:'3rem' }}>
        <div style={{ marginBottom:12, display:'flex', justifyContent:'center', opacity:.3 }}>
          <Icon name="clock" size={36} color={C.gray} />
        </div>
        <div style={{ fontWeight:700, color:C.black, marginBottom:4 }}>No history yet</div>
        <div style={{ fontSize:12, color:C.gray }}>Your checked reviews will appear here.</div>
      </Card>
    ) : <>
      <div style={{ marginBottom:14 }}>
        <Btn onClick={onClear} variant="ghost">
          <Icon name="trash" size={13} color={C.gray} />
          Clear History
        </Btn>
      </div>
      <Card style={{ padding:0, overflow:'hidden' }}>
        <div style={{ display:'grid', gridTemplateColumns:'80px 1fr 110px 90px 70px',
          gap:8, padding:'10px 16px', background:C.lgray,
          borderBottom:`1px solid ${C.border}`,
          fontSize:9, fontWeight:700, color:C.gray,
          textTransform:'uppercase', letterSpacing:'.08em' }}>
          <span>Time</span><span>Review</span>
          <span>Result</span><span>Tone</span><span>Conf.</span>
        </div>
        {[...history].reverse().map((h,i)=>(
          <div key={i} style={{ display:'grid',
            gridTemplateColumns:'80px 1fr 110px 90px 70px',
            gap:8, padding:'10px 16px', alignItems:'center',
            borderBottom:i<history.length-1?`1px solid ${C.lgray}`:'none',
            borderLeft:`3px solid ${h.is_fake?C.red:C.green}` }}>
            <span style={{ fontSize:11, color:'#94A3B8' }}>{h.time}</span>
            <span style={{ fontSize:12, color:C.slate }}>{h.text}</span>
            <Badge fake={h.is_fake} />
            <span style={{ fontSize:11, color:C.gray }}>{h.sentiment}</span>
            <span style={{ fontSize:11, color:C.gray }}>{h.confidence}%</span>
          </div>
        ))}
      </Card>
    </>}
  </div>
}

// ══════════════════════════════════════════════════════════
//   PAGE: HOW TO USE
// ══════════════════════════════════════════════════════════
function HowToUse() {
  return <div>
    <div style={{ marginBottom:24 }}>
      <h1 style={{ fontSize:22, fontWeight:800, color:C.black, marginBottom:3 }}>How to Use</h1>
      <p style={{ color:C.gray, fontSize:13 }}>Everything you need to get the most out of Review Analyzer.</p>
    </div>

    <div style={{ background:`linear-gradient(135deg,#0A2A35 0%,#13C9CC 50%,#08B4E6 100%)`,
      borderRadius:10, padding:'1.5rem 2rem', marginBottom:20 }}>
      <div style={{ fontSize:13, fontWeight:700, color:C.white, marginBottom:8 }}>Quick Start</div>
      <div style={{ fontSize:12, color:'rgba(255,255,255,.65)', lineHeight:1.75 }}>
        Fastest way: click <strong style={{color:C.white}}>Check a Review</strong> in the sidebar,
        paste any review, and click <strong style={{color:C.white}}>Analyze Review</strong>.
        You get your result in under a second.
      </div>
    </div>

    {[
      ['search','Check a Single Review',[
        'Click Check a Review in the left sidebar.',
        'Copy any review from Amazon, Google, Trustpilot, or anywhere.',
        'Paste it into the text box and click Analyze Review.',
        'Read your result — Fake or Legitimate — with confidence score and signal breakdown.',
      ]],
      ['upload','Upload a File of Reviews',[
        'Click Upload and Scan File in the sidebar.',
        'Prepare a CSV file with a review_text, body, or review column. Or a TXT file with one review per line.',
        'Click the upload area and select your file. You will see a green confirmation.',
        'Click Run Scan. Download the results as a CSV when done.',
      ]],
      ['globe','Scan Website Reviews',[
        'Click Scan Website Reviews in the sidebar.',
        'Paste any review page URL into the input box.',
        'Click Scan URL. We fetch and analyse the reviews automatically.',
        'If the website blocks access, copy reviews manually and use Upload and Scan File instead.',
      ]],
    ].map(([ico,title,steps])=>(
      <Card key={title} style={{ marginBottom:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
          <Icon name={ico} size={18} color={C.blue} />
          <div style={{ fontSize:14, fontWeight:700, color:C.black }}>{title}</div>
        </div>
        <ol style={{ paddingLeft:18, margin:0 }}>
          {steps.map((s,i)=>(
            <li key={i} style={{ fontSize:13, color:C.slate, lineHeight:1.7, marginBottom:5 }}>{s}</li>
          ))}
        </ol>
      </Card>
    ))}

    <Card>
      <div style={{ display:'flex', alignItems:'center', gap:8,
        fontWeight:700, color:C.black, fontSize:14, marginBottom:14 }}>
        <Icon name="shield" size={16} color={C.blue} />
        What Our AI Looks For
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
        {[
          ['Emotional Words',    'Fake reviews overuse superlatives like "amazing", "incredible", "horrible" to manipulate emotions.'],
          ['Exclamation Marks',  'Fake reviews use excessive exclamation marks to manufacture excitement and urgency.'],
          ['ALL CAPS Usage',     'Overusing capital letters is a technique to create false emphasis in fake reviews.'],
          ['I / Me / My',        'Fake writers overuse first-person words to simulate genuine personal experience.'],
          ['Repetitive Wording', 'Fake reviews repeat phrases because they are formulaic, not from real experience.'],
          ['Word Variety',       'Genuine reviews use natural word variety. Fake reviews have low lexical diversity.'],
          ['Tone Analysis',      'We measure sentiment polarity and subjectivity to detect manipulation patterns.'],
          ['Exclusive Words',    'Liars avoid contrast words like "but", "except", "however" — these indicate nuance.'],
        ].map(([title,desc])=>(
          <div key={title} style={{ background:C.lgray, border:`1px solid ${C.border}`,
            borderRadius:7, padding:'10px 14px' }}>
            <div style={{ fontSize:12, fontWeight:700, color:C.black, marginBottom:4 }}>{title}</div>
            <div style={{ fontSize:11, color:C.gray, lineHeight:1.6 }}>{desc}</div>
          </div>
        ))}
      </div>
    </Card>
  </div>
}

// ══════════════════════════════════════════════════════════
//   MAIN APP
// ══════════════════════════════════════════════════════════
export default function App() {
  const [page,    setPage]    = useState('dashboard')
  const [history, setHistory] = useState([])
  const [sidebar, setSidebar] = useState(true)

  function addToHistory(items) {
    const ts = new Date().toLocaleTimeString('en-US',{hour12:false})
    const arr = Array.isArray(items) ? items : [items]
    setHistory(prev=>[...prev,...arr.map(r=>({
      time:ts, text:r.text_preview||'',
      is_fake:r.is_fake,
      sentiment:r.sentiment?.label||r.sentiment||'—',
      confidence:r.confidence||'—'
    }))])
  }

  const navGroups = [
    ['DETECT',[
      ['dashboard','Dashboard',   'home'],
      ['single',   'Check a Review','search'],
      ['batch',    'Upload & Scan', 'upload'],
      ['website',  'Scan Website',  'globe'],
    ]],
    ['REPORTS',[
      ['history',  'History',     'clock'],
    ]],
    ['HELP',[
      ['guide',    'How to Use',  'help'],
    ]],
  ]

  return (
    <div style={{ fontFamily:'Inter,sans-serif', background:'#F0F5FF',
      minHeight:'100vh', display:'flex', flexDirection:'column' }}>

      {/* NAV */}
      <nav style={{ background:`linear-gradient(135deg,#0A2A35 0%,#0A4A5A 50%,#0A3A4A 100%)`, padding:'0 1.5rem', height:58, flexShrink:0,
        display:'flex', alignItems:'center', justifyContent:'space-between',
        position:'sticky', top:0, zIndex:100,
        borderBottom:`1px solid rgba(255,255,255,.06)`,
        boxShadow:'0 2px 8px rgba(0,0,0,.25)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <button onClick={()=>setSidebar(!sidebar)}
            style={{ background:'rgba(255,255,255,.08)', border:'none', borderRadius:7,
              width:32, height:32, cursor:'pointer', display:'flex',
              alignItems:'center', justifyContent:'center' }}>
            <Icon name="menu" size={15} color="rgba(255,255,255,.7)" />
          </button>
          <div style={{ width:1, height:24, background:'rgba(255,255,255,.1)' }} />
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:30, height:30, borderRadius:7,
              background:`linear-gradient(135deg,${C.blue},${C.blight})`,
              display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Icon name="search" size={14} color={C.white} />
            </div>
            <div>
              <div style={{ color:C.white, fontWeight:800, fontSize:14,
                letterSpacing:'-.01em' }}>Review Analyzer</div>
              <div style={{ color:'rgba(255,255,255,.35)', fontSize:9,
                letterSpacing:'.08em', textTransform:'uppercase' }}>
                AI-Powered Detection
              </div>
            </div>
          </div>
        </div>

        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:6,
            padding:'4px 10px', borderRadius:5, fontSize:11,
            background:'rgba(42,245,153,.12)', color:'#2AF599',
            border:'1px solid rgba(42,245,153,.25)', fontWeight:600 }}>
            <div style={{ width:6, height:6, borderRadius:'50%',
              background:'#2AF599', animation:'pulse 2s infinite' }} />
            AI Active
            <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
          </div>
          <div style={{ color:'rgba(255,255,255,.3)', fontSize:11 }}>Roll No: 23CS116</div>
        </div>
      </nav>

      <div style={{ display:'flex', flex:1 }}>

        {/* SIDEBAR */}
        {sidebar && (
          <aside style={{ width:200, background:`linear-gradient(180deg,#0A2A35 0%,#0A4A5A 100%)`, flexShrink:0,
            position:'sticky', top:58, height:'calc(100vh - 58px)',
            overflowY:'auto', borderRight:`1px solid rgba(255,255,255,.05)` }}>
            <div style={{ padding:'8px 0' }}>
              {navGroups.map(([group,items])=>(
                <div key={group}>
                  <div style={{ fontSize:9, fontWeight:700, color:'rgba(255,255,255,.2)',
                    padding:'14px 16px 5px', letterSpacing:'.12em',
                    textTransform:'uppercase' }}>{group}</div>
                  {items.map(([key,label,ico])=>(
                    <button key={key} onClick={()=>setPage(key)}
                      style={{ width:'100%', display:'flex', alignItems:'center',
                        gap:9, padding:'9px 14px', border:'none', cursor:'pointer',
                        textAlign:'left', fontFamily:'Inter,sans-serif',
                        background:page===key?'rgba(255,255,255,.1)':'transparent',
                        color:page===key?C.white:'rgba(255,255,255,.45)',
                        fontWeight:page===key?600:400, fontSize:13,
                        borderLeft:page===key?'2px solid #2AF599':'2px solid transparent',
                        transition:'all .12s' }}>
                      <Icon name={ico} size={14}
                        color={page===key?C.white:'rgba(255,255,255,.35)'} />
                      {label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* CONTENT */}
        <main style={{ flex:1, padding:'2rem', minWidth:0, maxWidth:1100 }}>
          {page==='dashboard' && <Dashboard history={history} />}
          {page==='single'    && <SingleReview onResult={r=>addToHistory([r])} />}
          {page==='batch'     && <BatchScan    onResults={addToHistory} />}
          {page==='website'   && <WebsiteScan  onResults={addToHistory} />}
          {page==='history'   && <History history={history} onClear={()=>setHistory([])} />}
          {page==='guide'     && <HowToUse />}
        </main>
      </div>

      {/* FOOTER */}
      <footer style={{ background:'#0A2A35', padding:'12px 2rem',
        display:'flex', justifyContent:'space-between', alignItems:'center',
        borderTop:`1px solid rgba(255,255,255,.05)` }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <Icon name="shield" size={13} color='rgba(255,255,255,.4)' />
          <span style={{ fontWeight:700, color:'rgba(255,255,255,.6)', fontSize:12 }}>
            Review Analyzer
          </span>
        </div>
        <div style={{ fontSize:11, color:'rgba(255,255,255,.25)', fontWeight:500 }}>
          Made by Roll No: 23CS116
        </div>
        <div style={{ fontSize:11, color:'rgba(255,255,255,.2)' }}>
          AI predictions — not guarantees
        </div>
      </footer>
    </div>
  )
}