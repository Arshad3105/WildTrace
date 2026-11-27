'use client'

import { useState, useEffect } from 'react'
import { Monitor, API, type RecordRow } from './monitor'
import { LiveClock } from './live-clock'
import {
  ArrowUpRight,
  Bell,
  Camera,
  ChevronDown,
  Clock3,
  Download,
  Eye,
  Filter,
  Leaf,
  MapPin,
  MoreHorizontal,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react'

const demoDetections = [
  { species: 'Bengal Tiger', confidence: '98.7%', location: 'Zone 04 · Ranthambore', time: '12 min ago', type: 'Endangered', image: '/images/forest-camera-trap.png' },
  { species: 'Indian Gaur', confidence: '96.2%', location: 'Zone 02 · Kanha', time: '38 min ago', type: 'Vulnerable', image: '/images/forest-camera-trap.png' },
  { species: 'Sloth Bear', confidence: '94.8%', location: 'Zone 07 · Bandhavgarh', time: '1 hr ago', type: 'Vulnerable', image: '/images/forest-camera-trap.png' },
]

export default function Page() {
  const [activeNav, setActiveNav] = useState('Overview')
  const [records,setRecords] = useState<RecordRow[]>([])
  const [backendError,setBackendError] = useState('')
  const [selectedId,setSelectedId] = useState('')
  const [search,setSearch] = useState('')
  async function refresh(){try{const r=await fetch(API+'/api/records');if(!r.ok)throw Error('Backend unavailable');setRecords(await r.json());setBackendError('')}catch{setBackendError('Backend offline — start the Python server.')}}
  useEffect(()=>{void refresh()},[])
  const detections=records.length?records.map(r=>({id:r.id,species:r.species,confidence:r.confidence.toFixed(1)+'%',location:r.camera,time:new Date(r.time).toLocaleString(),type:'AI prediction',image:API+r.image})):demoDetections.map((r,i)=>({...r,id:'demo-'+i}))
  const selected=detections.find(r=>r.id===selectedId)||detections[0]
  const visible=detections.filter(r=>r.species.toLowerCase().includes(search.toLowerCase()))
  const [showFilters, setShowFilters] = useState(false)
  const [alerted, setAlerted] = useState(false)

  return (
    <main className="min-h-screen bg-[#101916] text-[#eef3e9]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-white/8 bg-[#111c18] px-5 py-7 lg:flex lg:flex-col">
        <div className="flex items-center gap-3 px-2"><div className="grid size-9 place-items-center rounded-xl bg-[#d1f05a] text-[#172019]"><Leaf size={19} strokeWidth={2.5} /></div><div><p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#a9b5a4]">Field intelligence</p><p className="text-lg font-semibold tracking-tight">WildTrace</p></div></div>
        <div className="mt-14 flex flex-col gap-2">
          {['Overview', 'Live detections', 'Camera network', 'Species library', 'Reports'].map((item) => <button key={item} onClick={() => setActiveNav(item)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${activeNav === item ? 'bg-[#d1f05a] font-semibold text-[#172019]' : 'text-[#99a89c] hover:bg-white/6 hover:text-[#eef3e9]'}`}><span className={`size-1.5 rounded-full ${activeNav === item ? 'bg-[#172019]' : 'bg-[#718075]'}`} />{item}</button>)}
        </div>
        <div className="mt-auto rounded-2xl border border-white/8 bg-[#18251f] p-4"><div className="mb-3 flex items-center justify-between"><span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9eaa9e]">Network health</span><span className="size-2 rounded-full bg-[#d1f05a]" /></div><p className="text-2xl font-semibold">94.8%</p><p className="mt-1 text-xs text-[#8b9b8e]">Cameras reporting normally</p><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#2b3a31]"><div className="h-full w-[94.8%] rounded-full bg-[#d1f05a]" /></div></div>
      </aside>

      <section className="lg:ml-64">
        <header className="flex items-center justify-between border-b border-white/8 px-5 py-5 sm:px-8"><div><LiveClock /><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Welcome, Arshad<span className="text-[#d1f05a]">.</span></h1></div><div className="flex items-center gap-3"><button onClick={()=>{setActiveNav("Overview");setShowFilters(true)}} aria-label="Search" className="hidden rounded-xl border border-white/10 p-2.5 text-[#9eaa9e] hover:bg-white/6 sm:block"><Search size={18} /></button><button aria-label="Notifications" onClick={() => setAlerted(!alerted)} className="relative rounded-xl border border-white/10 p-2.5 text-[#9eaa9e] hover:bg-white/6"><Bell size={18} />{alerted && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-[#d1f05a]" />}</button><div className="grid size-10 place-items-center rounded-full bg-[#c8a888] text-sm font-semibold text-[#30271e]">AS</div></div></header>

        <div className="px-5 py-7 sm:px-8 sm:py-9">
          <div className="mb-4 flex flex-wrap gap-2 lg:hidden">{['Overview','Live detections','Camera network','Species library','Reports'].map(n=><button key={n} onClick={()=>setActiveNav(n)} className="rounded-xl bg-[#203027] px-3 py-2">{n}</button>)}</div>
          {backendError&&<p className="mb-3 text-sm text-amber-300">{backendError} <button onClick={refresh}>Retry</button></p>}
          {activeNav!=='Overview'?<Monitor nav={activeNav} records={records} refresh={refresh}/>:<>
          <p className="mb-3 text-xs text-[#a9b5a4]">{records.length?'Local detection data; conservation banner and network figures are illustrative.':'Demo dashboard — sample figures and images, not actual field measurements.'}</p>
          <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#18251f] shadow-2xl shadow-black/20"><img src="/images/forest-camera-trap.png" alt="Bengal tiger captured by a camera trap in a misty forest" className="absolute inset-0 size-full object-cover opacity-55" /><div className="absolute inset-0 bg-gradient-to-r from-[#111c18] via-[#111c18]/85 to-transparent" /><div className="relative max-w-2xl px-6 py-12 sm:px-10 sm:py-16"><div className="mb-5 flex items-center gap-2 text-xs font-medium text-[#d1f05a]"><span className="size-2 rounded-full bg-[#d1f05a] shadow-[0_0_12px_#d1f05a]" />SYSTEMS ONLINE · 1,248 CAMERAS</div><h2 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-balance sm:text-6xl">Every frame can change what we protect-C2R-30</h2><p className="mt-5 max-w-md text-sm leading-6 text-[#c0cabe] sm:text-base">WildTrace turns camera trap imagery into actionable intelligence for the people standing between wildlife and extinction.</p><div className="mt-8 flex flex-wrap gap-3"><button onClick={() => setActiveNav('Live detections')} className="flex items-center gap-2 rounded-xl bg-[#d1f05a] px-4 py-3 text-sm font-semibold text-[#172019] transition hover:bg-[#e2fb78]">Explore detections <ArrowUpRight size={16} /></button><button onClick={()=>setActiveNav("Live detections")} className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-4 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"><Play size={15} fill="currentColor" /> See how it works</button></div></div><div className="absolute bottom-5 right-6 hidden items-center gap-2 rounded-full border border-white/15 bg-[#111c18]/70 px-3 py-2 text-xs text-[#c0cabe] backdrop-blur sm:flex"><Camera size={14} className="text-[#d1f05a]" /> Live field feed <span className="ml-1 size-1.5 rounded-full bg-[#d1f05a]" /></div></div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[['Species identified', records.length?String(new Set(records.filter(r=>r.confidence>0).map(r=>r.species)).size):'18,429', records.length?'Local':'Sample', Sparkles], ['Protected area covered', '72,840', '+8.7%', MapPin], ['High-risk alerts', '24', '-18.2%', ShieldCheck], ['Mean confidence', records.length?(records.reduce((a,r)=>a+r.confidence,0)/records.length).toFixed(1)+'%':'96.8%', records.length?'Local':'Sample', TrendingUp]].map(([label, value, change, Icon]) => <div key={label as string} className="rounded-2xl border border-white/8 bg-[#16221d] p-5"><div className="flex items-center justify-between"><p className="text-xs text-[#91a095]">{label as string}</p><Icon size={17} className="text-[#a8b4a7]" /></div><div className="mt-4 flex items-end justify-between"><p className="text-3xl font-semibold tracking-tight">{value as string}</p><span className="rounded-full bg-[#d1f05a]/10 px-2 py-1 font-mono text-[10px] text-[#d1f05a]">{change as string}</span></div></div>)}</div>

          <div className="mt-7 grid gap-7 xl:grid-cols-[1.45fr_1fr]">
            <section className="rounded-2xl border border-white/8 bg-[#16221d] p-5 sm:p-6"><div className="flex items-start justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#849388]">Detection stream</p><h3 className="mt-2 text-xl font-semibold">Recent field activity</h3></div><div className="flex gap-2"><button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-[#aebaae] hover:bg-white/6"><Filter size={14} /> Filter</button><button aria-label="More options" className="rounded-lg border border-white/10 p-2 text-[#aebaae] hover:bg-white/6"><MoreHorizontal size={16} /></button></div></div>{showFilters && <div className="mt-4 flex items-center justify-between rounded-xl bg-[#203027] px-3 py-2 text-xs text-[#c6d0c3]"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search species" className="bg-transparent" /> <button onClick={() => setShowFilters(false)} aria-label="Close filters"><X size={14} /></button></div>}<div className="mt-5 flex flex-col gap-2">{visible.map((item) => <button key={item.id} onClick={() => setSelectedId(item.id)} className={`flex items-center gap-3 rounded-xl p-2 text-left transition ${selected.id === item.id ? 'bg-[#203027]' : 'hover:bg-white/5'}`}><img src={item.image} alt={`${item.species} detection`} className="size-14 rounded-lg object-cover object-center" /><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="truncate text-sm font-semibold">{item.species}</p><span className="rounded-full bg-[#d1f05a]/10 px-2 py-0.5 font-mono text-[9px] text-[#d1f05a]">{item.confidence}</span></div><p className="mt-1 truncate text-xs text-[#829187]">{item.location}</p></div><div className="hidden text-right sm:block"><p className="flex items-center gap-1 text-xs text-[#9ba89d]"><Clock3 size={12} /> {item.time}</p><p className="mt-1 text-[10px] text-[#c6a885]">{item.type}</p></div><ArrowUpRight size={16} className="text-[#718076]" /></button>)}</div><button onClick={()=>setActiveNav("Live detections")} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-xs font-semibold text-[#bcc8bc] hover:bg-white/5">View all detections <ArrowUpRight size={14} /></button></section>

            <section className="rounded-2xl border border-white/8 bg-[#16221d] p-5 sm:p-6"><div className="flex items-start justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#849388]">Selected detection</p><h3 className="mt-2 text-xl font-semibold">{selected.species}</h3></div><span className="rounded-full bg-[#d1f05a] px-2.5 py-1 text-[10px] font-semibold text-[#172019]">{records.length?"AI prediction":"Demo"}</span></div><div className="relative mt-5 overflow-hidden rounded-xl"><img src={selected.image} alt="Selected wildlife camera trap detection" className="h-48 w-full object-cover object-center" /><div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-[#101916]/75 px-2.5 py-1.5 text-[10px] text-white backdrop-blur"><Eye size={12} /> {selected.time}</div></div><div className="mt-5 grid grid-cols-2 gap-4"><div><p className="text-[10px] uppercase tracking-wider text-[#819086]">Confidence</p><p className="mt-1 text-lg font-semibold text-[#d1f05a]">{selected.confidence}</p></div><div><p className="text-[10px] uppercase tracking-wider text-[#819086]">Location</p><p className="mt-1 text-sm font-medium">{selected.location}</p></div></div><div className="mt-5 flex gap-2"><button onClick={()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(selected,null,2)],{type:"application/json"}));a.download="detection.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#d1f05a] py-3 text-xs font-semibold text-[#172019] hover:bg-[#e2fb78]"><Download size={14} /> Export record</button><button className="rounded-xl border border-white/10 px-4 text-[#bdc9bd] hover:bg-white/5"><MapPin size={15} /></button></div></section>
          </div>
          <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-[#d1f05a]/20 bg-[#d1f05a]/7 p-5 sm:flex-row sm:items-center sm:p-6"><div className="flex items-start gap-4"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#d1f05a] text-[#172019]"><ShieldCheck size={19} /></div><div><p className="font-semibold">Conservation impact this month</p><p className="mt-1 text-sm text-[#b4c0b2]">WildTrace helped rangers identify 7 new movement corridors across 3 protected areas.</p></div></div><button onClick={()=>setActiveNav("Reports")} className="flex items-center gap-2 text-sm font-semibold text-[#d1f05a]">Read impact report <ArrowUpRight size={15} /></button></div>
          </>}
        </div>
      </section>
    </main>
  )
}
