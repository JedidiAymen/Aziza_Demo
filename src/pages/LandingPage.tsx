import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import {
  Leaf, Satellite, Brain, Users, ArrowRight, Play,
  Check, MapPin, Moon, Sun, ChevronDown, ChevronUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion"

// ─── Types ────────────────────────────────────────────────────────────────────

interface PulseItem { type: "crit" | "warn" | "good" | "info"; label: string; val: string }
interface Ecosystem {
  icon: string; title: string; status: "crit" | "warn" | "stable"
  statusLabel: string; gradA: string; gradB: string; desc: string
  stats: [string, string][]
}
interface Voice { quote: string; name: string; role: string; icon: string; gradA: string; gradB: string }
interface TimelineItem { year: string; title: string; desc: string; tag: string }
interface Faq { q: string; a: string }

// ─── Data ─────────────────────────────────────────────────────────────────────

const STATS = [
  { label: "NGOs Active", display: "12,847", target: 12847 },
  { label: "Countries", display: "89", target: 89 },
  { label: "Alerts Sent", display: "2.3M", target: 2.3, suffix: "M", decimals: 1 },
  { label: "Uptime · 90 days", display: "99.7%", target: 99.7, suffix: "%", decimals: 1 },
  { label: "Data Processed", display: "14.2TB", target: 14.2, suffix: "TB", decimals: 1 },
]

const PULSE_ITEMS: PulseItem[] = [
  { type: "crit", label: "Amazon Wildfire", val: "847 km² · active" },
  { type: "warn", label: "Mekong Flooding", val: "+2.4m above normal" },
  { type: "good", label: "CO₂ Absorption", val: "↑ 3.2% this week" },
  { type: "info", label: "Arctic Ice", val: "–12% vs 2020" },
  { type: "crit", label: "Coral Bleaching", val: "GBR · stage 3" },
  { type: "warn", label: "Deforestation", val: "Borneo · 38 ha/h" },
  { type: "good", label: "Reforestation", val: "Congo Basin · +180k trees" },
  { type: "info", label: "Ocean Temp", val: "+0.8°C anomaly" },
  { type: "warn", label: "PM2.5 — Delhi", val: "312 µg/m³ · hazardous" },
  { type: "good", label: "Whale Migration", val: "North Atlantic on track" },
  { type: "crit", label: "Soil Erosion", val: "Sahel · critical zone" },
  { type: "info", label: "Glacier Retreat", val: "Alps · 1.2m/yr avg" },
]

const FEATURES = [
  {
    icon: Satellite,
    title: "Satellite monitoring",
    desc: "Continuous ingestion from 14 orbital feeds — optical, thermal, SAR and atmospheric. Detect deforestation, wildfires and pollution within minutes of occurrence.",
    visType: "sat" as const,
  },
  {
    icon: Brain,
    title: "AI prediction engine",
    desc: "Transformer + GNN hybrid models forecast ecological threats up to 7 days in advance with 94.7% accuracy, trained on 847K environmental data points.",
    visType: "ai" as const,
  },
  {
    icon: Users,
    title: "Citizen reporting",
    desc: "Volunteers submit geo-tagged ground-truth reports in under 30 seconds. NGO coordinators verify, escalate or dispatch within two hours.",
    visType: "cit" as const,
  },
]

const STEPS = [
  { num: "01 — Detect", title: "Satellites and sensors capture the signal", desc: "Continuous ingestion from optical, thermal, SAR and IoT sensor feeds — 14.2 TB processed every day." },
  { num: "02 — Analyze", title: "AI agents classify and triage threats", desc: "Five specialized agents cross-reference NDVI, weather and historical patterns, producing scored, explainable alerts." },
  { num: "03 — Act", title: "NGOs coordinate response in one workspace", desc: "Dispatch drones, assign field teams, broadcast volunteer bulletins — every action logged for transparency." },
]

const CHECKS = [
  { bold: "Live crisis map", rest: "with layered hotspot types and one-tap dispatch." },
  { bold: "AI intelligence reports", rest: "generated on demand, exportable as PDF." },
  { bold: "Drone fleet tracking", rest: "with battery, altitude and live camera feed." },
  { bold: "Volunteer broadcasts", rest: "via SMS, WhatsApp and Slack — multilingual." },
  { bold: "Open API and webhooks", rest: "plug into ArcGIS, Earth Engine and Zapier." },
]

const ECOSYSTEMS: Ecosystem[] = [
  {
    icon: "🌿", title: "Tropical Rainforests", status: "crit", statusLabel: "Critical",
    gradA: "oklch(0.52 0.18 144)", gradB: "oklch(0.38 0.12 160)",
    desc: "Home to 80% of terrestrial biodiversity. We track canopy density, NDVI changes, illegal clearing boundaries, and fire fronts at 10m resolution.",
    stats: [["38 ha/h", "Loss rate"], ["94 zones", "Active watch"], ["4 min", "Alert lag"]],
  },
  {
    icon: "🐠", title: "Coral Reefs", status: "warn", statusLabel: "Stressed",
    gradA: "oklch(0.70 0.12 220)", gradB: "oklch(0.55 0.14 230)",
    desc: "Ocean temperature anomalies, bleaching stage classification and crown-of-thorns tracking using satellite SST and citizen diver reports.",
    stats: [["58%", "GBR bleached"], ["+1.2°C", "SST anomaly"], ["22 reefs", "Monitored"]],
  },
  {
    icon: "❄️", title: "Polar Ice Sheets", status: "crit", statusLabel: "Critical",
    gradA: "oklch(0.85 0.08 200)", gradB: "oklch(0.65 0.13 200)",
    desc: "SAR-based ice extent and thickness mapping updated weekly. Calving event detection with automated alert routing to glaciology teams.",
    stats: [["–12%", "vs 2020"], ["1.2m/yr", "Retreat avg"], ["6 sheets", "Tracked"]],
  },
  {
    icon: "🌾", title: "Dryland & Savanna", status: "warn", statusLabel: "Stressed",
    gradA: "oklch(0.65 0.14 100)", gradB: "oklch(0.50 0.12 80)",
    desc: "Soil moisture index, desertification front tracking, and livestock pressure mapping across the Sahel, Horn of Africa and Australian outback.",
    stats: [["2.3M km²", "Under watch"], ["–22%", "Soil moisture"], ["18 NGOs", "Active"]],
  },
  {
    icon: "🌊", title: "Freshwater Wetlands", status: "stable", statusLabel: "Recovering",
    gradA: "oklch(0.55 0.16 144)", gradB: "oklch(0.38 0.14 170)",
    desc: "Flood boundary mapping, invasive species spread, and water quality index from satellite multispectral bands and IoT sensor networks.",
    stats: [["847 basins", "Mapped"], ["3,200", "IoT sensors"], ["+4%", "Recovery trend"]],
  },
  {
    icon: "🌫️", title: "Urban Air & Atmosphere", status: "warn", statusLabel: "Stressed",
    gradA: "oklch(0.45 0.10 270)", gradB: "oklch(0.60 0.08 250)",
    desc: "PM2.5, NO₂ and ozone concentration maps from Sentinel-5P fused with ground stations — updated hourly for 340 cities worldwide.",
    stats: [["340 cities", "Covered"], ["1h", "Update cycle"], ["71 alerts", "This week"]],
  },
]

const IMPACT_COUNTERS = [
  { icon: "🌳", num: "18.4M", label: "Trees restored" },
  { icon: "🔥", num: "2,340", label: "Fires contained" },
  { icon: "🐋", num: "340", label: "Species monitored" },
  { icon: "💧", num: "4.8B L", label: "Waterways saved" },
]

const TIMELINE: TimelineItem[] = [
  { year: "2022", title: "Amazon Emergency Response Network", desc: "EcoWatch satellite data enabled 12 NGOs to coordinate the fastest cross-border wildfire response in Amazon history — 847 km² contained in 72 hours.", tag: "Wildfire" },
  { year: "2023", title: "Mekong Basin Flood Early Warning", desc: "72-hour flood predictions allowed 180,000 people to evacuate before the basin reached record levels. Zero displacement fatalities in monitored zones.", tag: "Flood" },
  { year: "2024", title: "Congo Basin Reforestation Audit", desc: "Continuous NDVI tracking validated 18.4 million trees planted as part of the AFR100 initiative — replacing manual audits and cutting costs by 80%.", tag: "Reforestation" },
  { year: "2025", title: "Great Barrier Reef Bleaching Atlas", desc: "Real-time bleaching stage maps published openly allowed marine authorities to protect the most critical spawning grounds before the peak thermal event.", tag: "Marine" },
]

const VOICES: Voice[] = [
  { quote: "Before EcoWatch, our teams were reacting days after an incident. Now we're dispatching before the smoke is even visible from the ground. The 4-minute satellite lag is genuinely life-changing.", name: "Amara Diallo", role: "Field Director · GreenPeace Brazil", icon: "🌿", gradA: "oklch(0.52 0.18 144)", gradB: "oklch(0.38 0.12 160)" },
  { quote: "The AI explanations are what sold it for our team. It doesn't just say \"high fire risk\" — it tells you why, which factors are driving it, and which communities are in the path. That context saves hours.", name: "Lena Mwangi", role: "Data Lead · WWF East Africa", icon: "🌊", gradA: "oklch(0.70 0.12 220)", gradB: "oklch(0.55 0.14 230)" },
  { quote: "We validated 18 million trees in the Congo Basin using EcoWatch NDVI data. What used to take six months of manual audit now takes two weeks. Our donors trust the numbers now.", name: "Dr. Yuki Tanaka", role: "Science Officer · UNEP DataLab", icon: "🌾", gradA: "oklch(0.65 0.14 100)", gradB: "oklch(0.50 0.12 80)" },
]

const FAQS: Faq[] = [
  { q: "Is EcoWatch truly free and open source?", a: "Yes. EcoWatch is released under the MIT license. The full source code is on GitHub and you can self-host it on your own infrastructure at no cost. The hosted cloud tier is free for registered NGOs under our open-access programme." },
  { q: "What satellite data sources does the platform use?", a: "We ingest from 14 active feeds including Sentinel-1 (SAR), Sentinel-2 (optical), Sentinel-5P (atmospheric), Landsat 8/9, MODIS Terra/Aqua, VIIRS (thermal), and select commercial Planet Labs passes for critical zones." },
  { q: "How accurate is the AI prediction engine?", a: "Our transformer + GNN hybrid achieves 94.7% classification accuracy on held-out test sets for wildfire, deforestation, and flood events. 7-day forecasts carry a calibrated confidence score with plain-language explanations." },
  { q: "Can we integrate EcoWatch with our existing GIS tools?", a: "Absolutely. EcoWatch exposes a REST API and webhook system compatible with ArcGIS, QGIS, Google Earth Engine, and any platform that accepts GeoJSON or GeoTIFF. Zapier and Make integrations are available for non-technical coordinators." },
  { q: "How do citizen reports get verified?", a: "Reports from field volunteers are cross-referenced against satellite data before being promoted to the live feed. Our AI assigns a ground-truth confidence score. NGO coordinators can verify, escalate, or flag reports within the platform." },
]

const PARTNERS = ["GreenPeace Tech", "WWF Digital", "UNEP DataLab", "ReForest Now", "OceanWatch", "ClimateAI"]

const FOOTER_COLS: [string, string[]][] = [
  ["Product", ["Dashboard", "Crisis Map", "AI Insights", "Satellites"]],
  ["Resources", ["Documentation", "API reference", "Field guide", "Changelog"]],
  ["Community", ["GitHub", "Discord", "About", "Contact"]],
]

const NAV_LINKS = [
  { label: "Platform", href: "#platform" },
  { label: "Ecosystems", href: "#ecosystems" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Impact", href: "#impact" },
  { label: "Showcase", href: "#showcase" },
  { label: "Docs", href: "#" },
]

// ─── CSS tokens (mirror your index.css oklch palette) ────────────────────────

const CSS = `
  @keyframes pulseDot {
    0%,100% { box-shadow: 0 0 0 4px color-mix(in oklch, var(--primary) 25%, transparent); }
    50%      { box-shadow: 0 0 0 8px color-mix(in oklch, var(--primary) 0%, transparent); }
  }
  @keyframes floatY {
    0%,100% { transform: translateY(0); }
    50%     { transform: translateY(-8px); }
  }
  @keyframes ecoring {
    0%   { transform: scale(.6); opacity: .55; }
    100% { transform: scale(2.6); opacity: 0; }
  }
  @keyframes orbit {
    to { transform: translate(-50%,-50%) rotate(360deg); }
  }
  @keyframes barAnim {
    0%,100% { transform: scaleY(.6); }
    50%     { transform: scaleY(1); }
  }
  @keyframes tickerScroll {
    0%   { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }
  @keyframes pulseLive {
    0%,100% { opacity: 1; }
    50%     { opacity: 0.3; }
  }
`

// ─── Palette helpers ──────────────────────────────────────────────────────────

const PRIMARY = "var(--primary)"
const PRIMARY_DEEP = "oklch(0.5234 0.1347 144.1672)"
const DESTRUCTIVE = "var(--destructive)"
const AMBER = "oklch(0.78 0.15 80)"
const INFO = "oklch(0.7 0.13 230)"

function pulseColor(type: PulseItem["type"]) {
  if (type === "crit") return DESTRUCTIVE
  if (type === "warn") return AMBER
  if (type === "good") return PRIMARY
  return INFO
}

function statusColor(s: Ecosystem["status"]) {
  if (s === "crit") return DESTRUCTIVE
  if (s === "warn") return AMBER
  return PRIMARY
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCounter({ stat }: { stat: typeof STATS[0] }) {
  const [val, setVal] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el || started.current) return
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started.current) return
      started.current = true
      const dur = 1800, steps = 60
      let step = 0
      const t = setInterval(() => {
        step++
        const eased = 1 - Math.pow(1 - step / steps, 3)
        setVal(parseFloat((stat.target * eased).toFixed(stat.decimals ?? 0)))
        if (step >= steps) clearInterval(t)
      }, dur / steps)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [stat])

  const display = stat.decimals
    ? val.toFixed(stat.decimals) + (stat.suffix ?? "")
    : Math.round(val).toLocaleString() + (stat.suffix ?? "")

  return (
    <div ref={ref} className="text-center md:text-left">
      <div style={{ fontWeight: 800, fontSize: "clamp(28px,3vw,40px)", letterSpacing: "-0.02em", lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>
        {display}
      </div>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase" as const, color: "var(--muted-foreground)", marginTop: 6 }}>
        {stat.label}
      </div>
    </div>
  )
}

function HotDot({ color, top, left }: { color: string; top: string; left: string }) {
  return (
    <span style={{ position: "absolute", top, left, width: 14, height: 14, borderRadius: "50%", transform: "translate(-50%,-50%)", color }}>
      <span style={{ position: "absolute", inset: -4, borderRadius: "50%", background: "currentColor", opacity: 0.25, animation: "ecoring 2.4s ease-out infinite" }} />
      <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "currentColor", boxShadow: "0 0 16px currentColor" }} />
    </span>
  )
}

function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .5a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.6-4.04-1.6-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5z" />
    </svg>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const navigate = useNavigate()
  const [dark, setDark] = useState(true)
  const [alertSec, setAlertSec] = useState(0)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  useEffect(() => {
    const id = setInterval(() => setAlertSec(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [])

  const alertTime = alertSec < 60
    ? `${alertSec}s ago`
    : `${Math.floor(alertSec / 60)}m ${alertSec % 60}s ago`

  return (
    <div style={{ fontFamily: "var(--font-sans)", background: "var(--background)", color: "var(--foreground)", overflowX: "hidden", WebkitFontSmoothing: "antialiased" }}>
      <style>{CSS}</style>

      {/* ── NAV ─────────────────────────────────────────────────────────────── */}
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "color-mix(in oklch, var(--background) 78%, transparent)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", borderBottom: "1px solid color-mix(in oklch, var(--border) 60%, transparent)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}>

          <a href="#" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 18, letterSpacing: "-0.01em", textDecoration: "none", color: "var(--foreground)" }}>
            <span style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(140deg, ${PRIMARY}, ${PRIMARY_DEEP})`, display: "grid", placeItems: "center", boxShadow: `0 0 0 1px color-mix(in oklch, ${PRIMARY} 30%, transparent), 0 6px 20px -6px color-mix(in oklch, ${PRIMARY} 60%, transparent)` }}>
              <Leaf style={{ width: 18, height: 18, color: "white" }} />
            </span>
            EcoWatch
            <Badge variant="outline" style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.05em", textTransform: "uppercase", marginLeft: 6, color: PRIMARY, borderColor: `color-mix(in oklch, ${PRIMARY} 30%, transparent)`, background: `color-mix(in oklch, ${PRIMARY} 14%, transparent)` }}>
              v2.4.1
            </Badge>
          </a>

          <div className="hidden md:flex" style={{ alignItems: "center", gap: 32, fontSize: 14, color: "var(--muted-foreground)" }}>
            {NAV_LINKS.map(l => (
              <a key={l.label} href={l.href} style={{ textDecoration: "none", color: "var(--muted-foreground)", transition: "color .2s" }}
                onMouseEnter={e => (e.currentTarget.style.color = "var(--foreground)")}
                onMouseLeave={e => (e.currentTarget.style.color = "var(--muted-foreground)")}>
                {l.label}
              </a>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => setDark(d => !d)}
              style={{ width: 36, height: 36, borderRadius: 8, display: "grid", placeItems: "center", background: "color-mix(in oklch, var(--muted) 60%, transparent)", border: "1px solid var(--border)", cursor: "pointer", color: "var(--foreground)" }}
              title="Toggle theme">
              {dark ? <Sun style={{ width: 16, height: 16 }} /> : <Moon style={{ width: 16, height: 16 }} />}
            </button>
            <Button variant="ghost" size="sm">Sign in</Button>
            <Button size="sm" onClick={() => navigate("/dashboard")} style={{ background: PRIMARY, color: "oklch(0.18 0.04 145)", fontWeight: 600, gap: 6 }}>
              Launch dashboard <ArrowRight style={{ width: 14, height: 14 }} />
            </Button>
          </div>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <header id="platform" style={{ position: "relative", padding: "96px 0 64px", overflow: "hidden", isolation: "isolate" }}>
        <div style={{ position: "absolute", inset: "-10% -5% 0 -5%", zIndex: -2, background: `radial-gradient(60% 50% at 20% 10%, color-mix(in oklch, ${PRIMARY_DEEP} 45%, transparent) 0%, transparent 60%), radial-gradient(45% 40% at 85% 25%, color-mix(in oklch, ${PRIMARY} 35%, transparent) 0%, transparent 65%), radial-gradient(80% 60% at 50% 110%, color-mix(in oklch, ${PRIMARY} 25%, transparent) 0%, transparent 60%), linear-gradient(180deg, oklch(0.20 0.025 150) 0%, var(--background) 70%)` }} />
        <div style={{ position: "absolute", inset: 0, zIndex: -1, backgroundImage: `linear-gradient(to right, color-mix(in oklch, var(--border) 35%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklch, var(--border) 35%, transparent) 1px, transparent 1px)`, backgroundSize: "64px 64px", maskImage: "radial-gradient(60% 60% at 50% 40%, black 30%, transparent 80%)", WebkitMaskImage: "radial-gradient(60% 60% at 50% 40%, black 30%, transparent 80%)", opacity: 0.6 }} />

        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px", display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 64, alignItems: "center" }}>
          {/* Left */}
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: PRIMARY, marginBottom: 28 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: PRIMARY, animation: "pulseDot 2s ease-in-out infinite" }} />
              Open-source · Built for environmental NGOs
            </div>
            <h1 style={{ fontFamily: "var(--font-serif)", fontWeight: 900, fontSize: "clamp(44px, 5.6vw, 76px)", lineHeight: 1.04, letterSpacing: "-0.02em", margin: "0 0 24px" }}>
              Protect the planet.
              <span style={{ color: PRIMARY, display: "block" }}>One data point at a time.</span>
            </h1>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: "var(--muted-foreground)", maxWidth: 540, margin: "0 0 36px" }}>
              EcoWatch gives environmental NGOs real-time satellite intelligence, AI-powered crisis prediction, and citizen-powered ground truth — all in one open platform.
            </p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
              <Button size="lg" onClick={() => navigate("/dashboard")} style={{ background: PRIMARY, color: "oklch(0.18 0.04 145)", fontWeight: 700, gap: 8, boxShadow: `0 8px 24px -10px color-mix(in oklch, ${PRIMARY} 80%, transparent)` }}>
                Launch dashboard <ArrowRight style={{ width: 16, height: 16 }} />
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="lg" style={{ gap: 8 }}>
                    <Play style={{ width: 16, height: 16, fill: "currentColor" }} />
                    Watch demo · 3:42
                  </Button>
                </DialogTrigger>
                <DialogContent style={{ maxWidth: 720, background: "var(--card)", border: "1px solid var(--border)", padding: 0, overflow: "hidden" }}>
                  <DialogHeader style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
                    <DialogTitle>EcoWatch — Platform demo</DialogTitle>
                  </DialogHeader>
                  <div style={{ aspectRatio: "16/9", background: `radial-gradient(40% 50% at 50% 50%, color-mix(in oklch, ${PRIMARY_DEEP} 50%, transparent) 0%, transparent 70%), linear-gradient(180deg, oklch(0.16 0.025 150), oklch(0.10 0.02 150))`, display: "grid", placeItems: "center", position: "relative" }}>
                    <button style={{ width: 84, height: 84, borderRadius: "50%", background: PRIMARY, color: "oklch(0.18 0.04 145)", display: "grid", placeItems: "center", boxShadow: `0 0 0 8px color-mix(in oklch, ${PRIMARY} 18%, transparent)`, border: "none", cursor: "pointer" }}>
                      <Play style={{ width: 28, height: 28, fill: "currentColor" }} />
                    </button>
                    <div style={{ position: "absolute", bottom: 16, left: 16, fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>Demo video · 3:42 · 1080p</div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div style={{ marginTop: 36, display: "flex", gap: 24, flexWrap: "wrap", fontSize: 13, color: "var(--muted-foreground)" }}>
              {["MIT-licensed", "Self-hosted or cloud", "14 satellite feeds"].map(item => (
                <span key={item} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <Check style={{ width: 16, height: 16, color: PRIMARY }} />{item}
                </span>
              ))}
            </div>
          </div>

          {/* Right: hero visual */}
          <div style={{ position: "relative" }}>
            <Card style={{ borderRadius: 18, overflow: "hidden", padding: 16, background: `linear-gradient(160deg, var(--card) 0%, color-mix(in oklch, var(--background) 92%, black 8%) 100%)`, boxShadow: `0 30px 80px -30px color-mix(in oklch, black 70%, transparent), 0 0 0 1px color-mix(in oklch, ${PRIMARY} 8%, transparent)` }}>
              <CardContent style={{ padding: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "oklch(0.68 0.18 25)" }} />
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: AMBER }} />
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: PRIMARY }} />
                  <span style={{ marginLeft: 12, fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--muted-foreground)" }}>crisis_map.live · 14 feeds · 2,847 sensors</span>
                </div>
                <div style={{ marginTop: 14, position: "relative", borderRadius: 12, aspectRatio: "16/11", background: `radial-gradient(40% 40% at 30% 30%, color-mix(in oklch, ${PRIMARY_DEEP} 55%, transparent) 0%, transparent 60%), radial-gradient(35% 40% at 75% 65%, color-mix(in oklch, ${PRIMARY} 40%, transparent) 0%, transparent 60%), linear-gradient(180deg, oklch(0.16 0.025 150), oklch(0.22 0.03 150))`, overflow: "hidden", border: "1px solid var(--border)" }}>
                  <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(to right, color-mix(in oklch, ${PRIMARY} 18%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklch, ${PRIMARY} 18%, transparent) 1px, transparent 1px)`, backgroundSize: "28px 28px", opacity: 0.35, maskImage: "radial-gradient(70% 70% at 50% 50%, black 40%, transparent 90%)" }} />
                  <HotDot color={DESTRUCTIVE} top="38%" left="22%" />
                  <HotDot color={DESTRUCTIVE} top="62%" left="78%" />
                  <HotDot color={AMBER} top="30%" left="55%" />
                  <HotDot color="oklch(0.55 0.1 60)" top="68%" left="38%" />
                  <HotDot color={INFO} top="78%" left="67%" />
                  <HotDot color={INFO} top="80%" left="18%" />
                  <HotDot color={DESTRUCTIVE} top="48%" left="48%" />
                  <div style={{ position: "absolute", left: 14, bottom: 14, background: "color-mix(in oklch, var(--background) 80%, transparent)", backdropFilter: "blur(10px)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 12px", fontSize: 11, width: 200 }}>
                    {[["Region", "Pará, BR"], ["Type", "Wildfire"]].map(([k, v]) => (
                      <div key={k} style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", color: "var(--muted-foreground)" }}>{k}</span>
                        <span style={{ fontWeight: 600, color: k === "Type" ? DESTRUCTIVE : undefined }}>{v}</span>
                      </div>
                    ))}
                    <hr style={{ border: "none", borderTop: "1px dashed var(--border)", margin: "6px 0" }} />
                    {[["Area", "847 km²"], ["Confidence", "94.7%"]].map(([k, v]) => (
                      <div key={k} style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--muted-foreground)" }}>{k}</span>
                        <span style={{ fontWeight: 600 }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Floating alert */}
            <div style={{ position: "absolute", right: -18, top: "18%", width: 290, background: "color-mix(in oklch, var(--card) 95%, transparent)", border: `1px solid color-mix(in oklch, ${DESTRUCTIVE} 25%, var(--border))`, borderRadius: 12, padding: "14px 16px", boxShadow: "0 20px 50px -20px color-mix(in oklch, black 70%, transparent)", animation: "floatY 6s ease-in-out infinite" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Badge style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", background: `color-mix(in oklch, ${DESTRUCTIVE} 18%, transparent)`, color: DESTRUCTIVE, border: `1px solid color-mix(in oklch, ${DESTRUCTIVE} 35%, transparent)` }}>Critical</Badge>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--muted-foreground)" }}>{alertTime}</span>
              </div>
              <h4 style={{ margin: "10px 0 4px", fontSize: 14, fontWeight: 700 }}>Wildfire detected — Eastern Amazon</h4>
              <p style={{ margin: 0, fontSize: 12, color: "var(--muted-foreground)", lineHeight: 1.5 }}>Thermal anomaly confirmed by Sentinel-2A. Smoke plume drift toward populated zone.</p>
              <div style={{ marginTop: 10, display: "flex", gap: 10, fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--muted-foreground)" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><MapPin style={{ width: 11, height: 11 }} />-3.21° / -52.94°</span>
                <span>SAT-2A · 04:12</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── STATS BAR ───────────────────────────────────────────────────────── */}
      <section style={{ background: `linear-gradient(180deg, oklch(0.22 0.025 148), oklch(0.20 0.025 150))`, borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "36px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px", display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 24 }}>
          {STATS.map(s => <StatCounter key={s.label} stat={s} />)}
        </div>
      </section>

      {/* ── EARTH PULSE TICKER ──────────────────────────────────────────────── */}
      <div style={{ background: "color-mix(in oklch, var(--card) 80%, transparent)", borderBottom: "1px solid var(--border)", overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 80, zIndex: 2, background: "linear-gradient(to right, var(--background), transparent)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 80, zIndex: 2, background: "linear-gradient(to left, var(--background), transparent)", pointerEvents: "none" }} />
        <div style={{ display: "flex", whiteSpace: "nowrap", animation: "tickerScroll 40s linear infinite" }}>
          {[...PULSE_ITEMS, ...PULSE_ITEMS].map((item, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "14px 28px", borderRight: "1px solid var(--border)", fontSize: 13, flexShrink: 0 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, background: pulseColor(item.type), boxShadow: `0 0 8px ${pulseColor(item.type)}` }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted-foreground)" }}>{item.label}</span>
              <span style={{ fontWeight: 700 }}>{item.val}</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── FEATURES ────────────────────────────────────────────────────────── */}
      <section id="features" style={{ padding: "120px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ maxWidth: 720, marginBottom: 72 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: PRIMARY, marginBottom: 16 }}>Platform</div>
            <h2 style={{ fontFamily: "var(--font-serif)", fontWeight: 700, fontSize: "clamp(32px, 3.6vw, 48px)", lineHeight: 1.1, letterSpacing: "-0.02em", margin: "0 0 16px" }}>Three signals. One operational picture.</h2>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: "var(--muted-foreground)", maxWidth: 620, margin: 0 }}>From orbit to ground truth, EcoWatch combines the three pillars that no single data source can provide alone.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
            {FEATURES.map(f => (
              <Card key={f.title} style={{ borderRadius: 16, overflow: "hidden", transition: "transform .25s ease, border-color .25s", cursor: "default" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLElement).style.borderColor = `color-mix(in oklch, ${PRIMARY} 45%, var(--border))` }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ""; (e.currentTarget as HTMLElement).style.borderColor = "" }}>
                <CardContent style={{ padding: 32 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: `color-mix(in oklch, ${PRIMARY} 15%, transparent)`, color: PRIMARY, display: "grid", placeItems: "center", marginBottom: 24, border: `1px solid color-mix(in oklch, ${PRIMARY} 30%, transparent)` }}>
                    <f.icon style={{ width: 22, height: 22 }} />
                  </div>
                  <h3 style={{ margin: "0 0 10px", fontSize: 20, fontWeight: 700, letterSpacing: "-0.01em" }}>{f.title}</h3>
                  <p style={{ margin: 0, color: "var(--muted-foreground)", fontSize: 14.5, lineHeight: 1.6 }}>{f.desc}</p>
                  {/* Feature viz */}
                  <div style={{ marginTop: 28, height: 110, borderRadius: 10, border: "1px dashed var(--border)", background: "color-mix(in oklch, var(--background) 50%, transparent)", position: "relative", overflow: "hidden" }}>
                    {f.visType === "sat" && (
                      <>
                        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 30% 60%, color-mix(in oklch, ${PRIMARY_DEEP} 60%, transparent) 0%, transparent 40%), radial-gradient(circle at 70% 40%, color-mix(in oklch, ${PRIMARY} 50%, transparent) 0%, transparent 40%)` }} />
                        <div style={{ position: "absolute", left: "50%", top: "50%", width: 100, height: 100, borderRadius: "50%", border: `1px dashed color-mix(in oklch, ${PRIMARY} 50%, transparent)`, transform: "translate(-50%,-50%)" }} />
                        <div style={{ position: "absolute", left: "50%", top: "50%", width: 100, height: 100, transform: "translate(-50%,-50%)", animation: "orbit 8s linear infinite" }}>
                          <span style={{ position: "absolute", right: -4, top: "50%", width: 8, height: 8, borderRadius: "50%", background: PRIMARY, boxShadow: `0 0 10px ${PRIMARY}`, transform: "translateY(-50%)" }} />
                        </div>
                      </>
                    )}
                    {f.visType === "ai" && (
                      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 6, padding: 16, height: "100%" }}>
                        {[30, 55, 38, 78, 62, 92, 70, 45].map((h, i) => (
                          <div key={i} style={{ width: 14, background: `linear-gradient(180deg, ${PRIMARY}, ${PRIMARY_DEEP})`, borderRadius: "3px 3px 0 0", height: `${h}%`, animation: "barAnim 2.4s ease-in-out infinite", animationDelay: `${i * 0.15}s`, transformOrigin: "bottom" }} />
                        ))}
                      </div>
                    )}
                    {f.visType === "cit" && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 6, padding: 14 }}>
                        {Array.from({ length: 32 }, (_, i) => {
                          const on = [2, 3, 7, 9, 12, 14, 16, 19, 22, 24, 26, 29, 31].includes(i)
                          return <div key={i} style={{ aspectRatio: "1", borderRadius: "50%", background: on ? PRIMARY : `color-mix(in oklch, ${PRIMARY} 30%, transparent)`, border: `1px solid color-mix(in oklch, ${PRIMARY} 40%, transparent)`, boxShadow: on ? `0 0 8px color-mix(in oklch, ${PRIMARY} 70%, transparent)` : "none" }} />
                        })}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────────── */}
      <section id="how-it-works" style={{ paddingBottom: 120 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ maxWidth: 720, marginBottom: 72 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: PRIMARY, marginBottom: 16 }}>Workflow</div>
            <h2 style={{ fontFamily: "var(--font-serif)", fontWeight: 700, fontSize: "clamp(32px, 3.6vw, 48px)", lineHeight: 1.1, letterSpacing: "-0.02em", margin: 0 }}>From orbit to action in three steps.</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
            {STEPS.map((s, i) => (
              <div key={i} style={{ padding: "40px 32px", borderRight: i < 2 ? "1px solid var(--border)" : "none" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: PRIMARY, marginBottom: 14 }}>{s.num}</div>
                <h4 style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 700, letterSpacing: "-0.01em" }}>{s.title}</h4>
                <p style={{ margin: 0, color: "var(--muted-foreground)", fontSize: 14.5, lineHeight: 1.6, maxWidth: 320 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SHOWCASE ─────────────────────────────────────────────────────────── */}
      <section id="showcase" style={{ paddingBottom: 120 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px", display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 64, alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: PRIMARY, marginBottom: 16 }}>Built for the field</div>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(30px, 3.4vw, 42px)", lineHeight: 1.1, letterSpacing: "-0.02em", margin: "0 0 16px", fontWeight: 700 }}>A control room your coordinators will actually use.</h2>
            <p style={{ color: "var(--muted-foreground)", fontSize: 17, lineHeight: 1.6, margin: 0 }}>Designed with field coordinators across the Amazon, Congo and Mekong basins. Every screen earns its place — from drone feed to dispatch.</p>
            <ul style={{ listStyle: "none", padding: 0, margin: "28px 0 0", display: "flex", flexDirection: "column", gap: 18 }}>
              {CHECKS.map(c => (
                <li key={c.bold} style={{ display: "flex", alignItems: "flex-start", gap: 12, fontSize: 15, lineHeight: 1.5 }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: `color-mix(in oklch, ${PRIMARY} 18%, transparent)`, color: PRIMARY, display: "grid", placeItems: "center", flexShrink: 0, border: `1px solid color-mix(in oklch, ${PRIMARY} 35%, transparent)` }}>
                    <Check style={{ width: 12, height: 12 }} />
                  </span>
                  <div><strong style={{ fontWeight: 600 }}>{c.bold}</strong>&nbsp;<span style={{ color: "var(--muted-foreground)" }}>{c.rest}</span></div>
                </li>
              ))}
            </ul>
          </div>

          {/* Mock dashboard */}
          <Card style={{ borderRadius: 18, boxShadow: "0 30px 80px -30px color-mix(in oklch, black 70%, transparent)" }}>
            <CardHeader style={{ padding: "18px 18px 14px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Operations · Dashboard</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "var(--font-mono)", fontSize: 10, color: PRIMARY, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: PRIMARY, animation: "pulseLive 1.6s ease-in-out infinite" }} />Live
              </span>
            </CardHeader>
            <CardContent style={{ padding: "0 18px 18px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                {[["Active crises", "47", "warn"], ["Areas monitored", "2,847", ""], ["AI accuracy", "94.7%", "ok"]].map(([l, v, t]) => (
                  <Card key={l} style={{ background: "var(--muted)", borderRadius: 10 }}>
                    <CardContent style={{ padding: 12 }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{l}</div>
                      <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", marginTop: 4, color: t === "warn" ? DESTRUCTIVE : t === "ok" ? PRIMARY : "var(--foreground)" }}>{v}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div style={{ height: 160, borderRadius: 10, border: "1px solid var(--border)", background: `radial-gradient(35% 40% at 22% 60%, color-mix(in oklch, ${PRIMARY_DEEP} 55%, transparent) 0%, transparent 60%), radial-gradient(30% 40% at 75% 35%, color-mix(in oklch, ${PRIMARY} 40%, transparent) 0%, transparent 60%), linear-gradient(180deg, oklch(0.18 0.025 150), oklch(0.22 0.03 150))`, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(to right, color-mix(in oklch, ${PRIMARY} 18%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklch, ${PRIMARY} 18%, transparent) 1px, transparent 1px)`, backgroundSize: "24px 24px", opacity: 0.4 }} />
                <div style={{ display: "flex", alignItems: "flex-end", gap: 6, padding: 16, height: "100%", position: "relative" }}>
                  {[35, 52, 48, 74, 62, 88, 71, 55, 80, 66, 42, 58].map((h, i) => (
                    <div key={i} style={{ flex: 1, borderRadius: "3px 3px 0 0", height: `${h}%`, background: `linear-gradient(180deg, ${PRIMARY}, ${PRIMARY_DEEP})` }} />
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
                {[{ color: DESTRUCTIVE, title: "Wildfire — Pará", meta: "2 min ago · 847 km²" }, { color: INFO, title: "Flood — Mekong", meta: "9 min ago · rising" }].map(item => (
                  <div key={item.title} style={{ padding: 12, border: "1px solid var(--border)", borderRadius: 10, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: item.color, boxShadow: `0 0 10px ${item.color}`, flexShrink: 0 }} />
                    <div style={{ fontSize: 11 }}>
                      <strong>{item.title}</strong><br />
                      <span style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{item.meta}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ── ECOSYSTEMS ───────────────────────────────────────────────────────── */}
      <section id="ecosystems" style={{ padding: "120px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ maxWidth: 720, marginBottom: 72 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: PRIMARY, marginBottom: 16 }}>What we monitor</div>
            <h2 style={{ fontFamily: "var(--font-serif)", fontWeight: 700, fontSize: "clamp(32px, 3.6vw, 48px)", lineHeight: 1.1, letterSpacing: "-0.02em", margin: "0 0 16px" }}>Every living system. On one platform.</h2>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: "var(--muted-foreground)", maxWidth: 620, margin: 0 }}>From ancient rainforests to polar ice caps, EcoWatch tracks the health signals of Earth's most critical ecosystems in real-time.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {ECOSYSTEMS.map(eco => {
              const sc = statusColor(eco.status)
              return (
                <Card key={eco.title} style={{ borderRadius: 16, overflow: "hidden", transition: "transform .25s ease, border-color .25s", cursor: "default", position: "relative" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLElement).style.borderColor = `color-mix(in oklch, ${PRIMARY} 45%, var(--border))` }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ""; (e.currentTarget as HTMLElement).style.borderColor = "" }}>
                  {/* Top gradient bar */}
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${eco.gradA}, ${eco.gradB})` }} />
                  <CardContent style={{ padding: "28px 24px", paddingTop: 31 }}>
                    <Badge style={{ position: "absolute", top: 18, right: 18, fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: sc, background: `color-mix(in oklch, ${sc} 12%, transparent)`, border: `1px solid color-mix(in oklch, ${sc} 30%, transparent)` }}>
                      ● {eco.statusLabel}
                    </Badge>
                    <span style={{ fontSize: 32, display: "block", marginBottom: 16 }}>{eco.icon}</span>
                    <h4 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>{eco.title}</h4>
                    <p style={{ margin: "0 0 18px", color: "var(--muted-foreground)", fontSize: 14, lineHeight: 1.6 }}>{eco.desc}</p>
                    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                      {eco.stats.map(([val, lbl]) => (
                        <div key={lbl} style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--muted-foreground)" }}>
                          <strong style={{ display: "block", fontSize: 15, fontWeight: 700, fontFamily: "var(--font-sans)", color: "var(--foreground)" }}>{val}</strong>
                          {lbl}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── IMPACT ───────────────────────────────────────────────────────────── */}
      <section id="impact" style={{ position: "relative", overflow: "hidden", background: `linear-gradient(180deg, oklch(0.20 0.025 150), oklch(0.24 0.03 148))`, borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "96px 0" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0, background: `radial-gradient(50% 60% at 15% 50%, color-mix(in oklch, ${PRIMARY_DEEP} 40%, transparent) 0%, transparent 60%), radial-gradient(40% 50% at 85% 50%, color-mix(in oklch, ${PRIMARY} 30%, transparent) 0%, transparent 60%)` }} />
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px", position: "relative", zIndex: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 80, alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: PRIMARY, marginBottom: 16 }}>Restoration impact</div>
              <h2 style={{ fontFamily: "var(--font-serif)", fontWeight: 700, fontSize: "clamp(32px, 3.6vw, 48px)", lineHeight: 1.1, letterSpacing: "-0.02em", margin: "0 0 16px" }}>The data behind the difference.</h2>
              <p style={{ fontSize: 17, lineHeight: 1.6, color: "var(--muted-foreground)", margin: 0 }}>EcoWatch doesn't just monitor — it closes the loop. Every crisis detected becomes a coordinated response, logged and published as open data.</p>
              <div style={{ marginTop: 40, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                {IMPACT_COUNTERS.map(c => (
                  <Card key={c.label} style={{ backdropFilter: "blur(8px)", background: "color-mix(in oklch, var(--card) 70%, transparent)", borderRadius: 14, textAlign: "center" }}>
                    <CardContent style={{ padding: 24 }}>
                      <span style={{ fontSize: 28, display: "block", marginBottom: 12 }}>{c.icon}</span>
                      <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em", color: PRIMARY }}>{c.num}</div>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--muted-foreground)", marginTop: 6 }}>{c.label}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            {/* Timeline */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              {TIMELINE.map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 20, padding: "24px 0", borderBottom: i < TIMELINE.length - 1 ? "1px solid color-mix(in oklch, var(--border) 60%, transparent)" : "none" }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600, color: PRIMARY, letterSpacing: "0.06em", minWidth: 52, paddingTop: 2 }}>{item.year}</div>
                  <div style={{ flex: 1 }}>
                    <h5 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700 }}>{item.title}</h5>
                    <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted-foreground)", lineHeight: 1.55 }}>{item.desc}</p>
                  </div>
                  <Badge style={{ marginLeft: "auto", alignSelf: "flex-start", flexShrink: 0, fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", background: `color-mix(in oklch, ${PRIMARY} 14%, transparent)`, color: PRIMARY, border: `1px solid color-mix(in oklch, ${PRIMARY} 30%, transparent)` }}>{item.tag}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── VOICES ───────────────────────────────────────────────────────────── */}
      <section style={{ padding: "120px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ maxWidth: 720, marginBottom: 72 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: PRIMARY, marginBottom: 16 }}>Field voices</div>
            <h2 style={{ fontFamily: "var(--font-serif)", fontWeight: 700, fontSize: "clamp(32px, 3.6vw, 48px)", lineHeight: 1.1, letterSpacing: "-0.02em", margin: "0 0 16px" }}>Heard from the ground.</h2>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: "var(--muted-foreground)", margin: 0 }}>The people using EcoWatch every day are the ones protecting what's left.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {VOICES.map(v => (
              <Card key={v.name} style={{ borderRadius: 16, transition: "transform .25s ease, border-color .25s" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLElement).style.borderColor = `color-mix(in oklch, ${PRIMARY} 40%, var(--border))` }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ""; (e.currentTarget as HTMLElement).style.borderColor = "" }}>
                <CardContent style={{ padding: "28px 24px", display: "flex", flexDirection: "column", gap: 20, height: "100%" }}>
                  <p style={{ fontSize: 15, lineHeight: 1.7, color: "var(--muted-foreground)", flex: 1, margin: 0 }}>
                    <span style={{ color: PRIMARY, fontSize: 32, lineHeight: 0, verticalAlign: -12, marginRight: 4, fontFamily: "var(--font-serif)" }}>"</span>
                    {v.quote}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: `linear-gradient(140deg, ${v.gradA}, ${v.gradB})`, display: "grid", placeItems: "center", fontSize: 16, flexShrink: 0, border: `1px solid color-mix(in oklch, ${PRIMARY} 30%, transparent)` }}>{v.icon}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{v.name}</div>
                      <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{v.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────────── */}
      <section style={{ paddingBottom: 120 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ maxWidth: 720, marginBottom: 72 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: PRIMARY, marginBottom: 16 }}>FAQ</div>
            <h2 style={{ fontFamily: "var(--font-serif)", fontWeight: 700, fontSize: "clamp(32px, 3.6vw, 48px)", lineHeight: 1.1, letterSpacing: "-0.02em", margin: 0 }}>Common questions.</h2>
          </div>
          <div style={{ maxWidth: 860 }}>
            <Accordion type="single" collapsible>
              {FAQS.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger style={{ fontSize: 17, fontWeight: 600, fontFamily: "var(--font-sans)", textAlign: "left" }}>
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent style={{ fontSize: 15, color: "var(--muted-foreground)", lineHeight: 1.7 }}>
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* ── PARTNERS ─────────────────────────────────────────────────────────── */}
      <section style={{ padding: "72px 0", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <p style={{ textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--muted-foreground)", margin: "0 0 28px" }}>Trusted by leading organizations</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 20 }}>
            {PARTNERS.map(p => (
              <Card key={p} style={{ textAlign: "center", transition: "color .2s, border-color .2s", cursor: "default" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `color-mix(in oklch, ${PRIMARY} 40%, var(--border))` }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "" }}>
                <CardContent style={{ padding: "18px 12px", color: "var(--muted-foreground)", fontWeight: 600, fontSize: 14 }}>{p}</CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "120px 32px 0" }}>
        <Card style={{ borderRadius: 24, overflow: "hidden", textAlign: "center", background: `radial-gradient(60% 80% at 50% 0%, color-mix(in oklch, ${PRIMARY} 22%, transparent) 0%, transparent 60%), var(--card)` }}>
          <CardContent style={{ padding: 64 }}>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(32px, 3.6vw, 44px)", fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 14px" }}>Open. Operational. On every continent.</h2>
            <p style={{ color: "var(--muted-foreground)", fontSize: 17, maxWidth: 560, margin: "0 auto 28px" }}>Spin up EcoWatch in your own infrastructure or join the hosted network. Either way, the code is yours.</p>
            <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
              <Button size="lg" onClick={() => navigate("/dashboard")} style={{ background: PRIMARY, color: "oklch(0.18 0.04 145)", fontWeight: 700, gap: 8, boxShadow: `0 8px 24px -10px color-mix(in oklch, ${PRIMARY} 80%, transparent)` }}>
                Launch dashboard <ArrowRight style={{ width: 16, height: 16 }} />
              </Button>
              <Button variant="outline" size="lg" style={{ gap: 8 }}>
                <GithubIcon size={16} />
                View on GitHub
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── FOOTER ───────────────────────────────────────────────────────────── */}
      <footer style={{ padding: "80px 0 40px", color: "var(--muted-foreground)", borderTop: "1px solid var(--border)", marginTop: 96 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1fr", gap: 40, marginBottom: 48 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 18, color: "var(--foreground)", marginBottom: 16 }}>
                <span style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(140deg, ${PRIMARY}, ${PRIMARY_DEEP})`, display: "grid", placeItems: "center" }}>
                  <Leaf style={{ width: 18, height: 18, color: "white" }} />
                </span>
                EcoWatch
              </div>
              <p style={{ margin: 0, fontSize: 14, maxWidth: 320, lineHeight: 1.6 }}>An open intelligence platform for the people protecting the planet.</p>
            </div>
            {FOOTER_COLS.map(([heading, links]) => (
              <div key={heading}>
                <h6 style={{ fontSize: 12, fontFamily: "var(--font-mono)", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--foreground)", margin: "0 0 16px", fontWeight: 600 }}>{heading}</h6>
                {links.map(l => (
                  <a key={l} href="#" style={{ display: "block", padding: "4px 0", fontSize: 14, color: "var(--muted-foreground)", textDecoration: "none", transition: "color .2s" }}
                    onMouseEnter={e => (e.currentTarget.style.color = `${PRIMARY}`)}
                    onMouseLeave={e => (e.currentTarget.style.color = "var(--muted-foreground)")}>
                    {l}
                  </a>
                ))}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 24, borderTop: "1px solid var(--border)", fontSize: 12, fontFamily: "var(--font-mono)", letterSpacing: "0.04em" }}>
            <span>© 2026 EcoWatch Collective</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Badge style={{ padding: "3px 8px", borderRadius: 4, background: `color-mix(in oklch, ${PRIMARY} 18%, transparent)`, color: PRIMARY, border: `1px solid color-mix(in oklch, ${PRIMARY} 35%, transparent)`, fontSize: 10, letterSpacing: "0.14em" }}>MIT</Badge>
              Open source — free forever
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
