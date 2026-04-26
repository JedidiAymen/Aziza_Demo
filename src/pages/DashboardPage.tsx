import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import {
  TrendingUp, Map, Users, Brain, Flame, Wind, TreePine, Waves,
  AlertTriangle, Clock, MapPin, ChevronRight, Activity, Zap, X,
  CheckCircle, Radio, BarChart3,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"

// ── Mock Data ──────────────────────────────────────────────────────────────────

const INITIAL_ALERTS = [
  { id: 1, severity: "Critical", title: "Wildfire Detected — Eastern Amazon", location: "Pará, Brazil", mins: 2, icon: Flame, color: "#ef4444" },
  { id: 2, severity: "Warning", title: "Air Quality Threshold Exceeded", location: "Jakarta, Indonesia", mins: 7, icon: Wind, color: "#f97316" },
  { id: 3, severity: "Critical", title: "Illegal Deforestation Activity", location: "Congo Basin, DRC", mins: 14, icon: TreePine, color: "#ef4444" },
  { id: 4, severity: "Info", title: "Flash Flood Risk — Delta Region", location: "Mekong Delta, Vietnam", mins: 21, icon: Waves, color: "#3b82f6" },
  { id: 5, severity: "Warning", title: "NDVI Drop Detected — Sahel", location: "Sahel Zone, Mali", mins: 35, icon: BarChart3, color: "#f97316" },
  { id: 6, severity: "Info", title: "Satellite Pass Completed", location: "Siberian Tundra, Russia", mins: 48, icon: Activity, color: "#3b82f6" },
  { id: 7, severity: "Critical", title: "Toxic Discharge Detected", location: "Lagos Delta, Nigeria", mins: 56, icon: Wind, color: "#ef4444" },
  { id: 8, severity: "Warning", title: "Coral Bleaching Event", location: "Indonesian Archipelago", mins: 72, icon: Waves, color: "#f97316" },
  { id: 9, severity: "Info", title: "Wildfire Contained — Patagonia", location: "Santa Cruz, Argentina", mins: 95, icon: CheckCircle, color: "#3b82f6" },
  { id: 10, severity: "Warning", title: "Drought Risk Escalating", location: "Atacama, Chile", mins: 112, icon: AlertTriangle, color: "#f97316" },
]

const NEW_ALERT_POOL = [
  { severity: "Critical", title: "New Wildfire Hotspot Detected", location: "Borneo, Malaysia", icon: Flame, color: "#ef4444" },
  { severity: "Warning", title: "Smoke Plume Expanding", location: "Cerrado, Brazil", icon: Wind, color: "#f97316" },
  { severity: "Info", title: "Volunteer Team Deployed", location: "Sumatra, Indonesia", icon: Users, color: "#3b82f6" },
  { severity: "Critical", title: "Illegal Mining Activity", location: "Orinoco Delta, Venezuela", icon: AlertTriangle, color: "#ef4444" },
  { severity: "Warning", title: "Water Level Rising", location: "Ganges Delta, Bangladesh", icon: Waves, color: "#f97316" },
]

const HOTSPOTS = [
  { id: 1, top: "25%", left: "22%", type: "fire", icon: Flame, color: "#ef4444", label: "Amazon Wildfire", severity: "Critical", area: "142 km²", detected: "2h ago", action: "Deploy aerial unit to coordinate containment with local brigades" },
  { id: 2, top: "38%", left: "72%", type: "pollution", icon: Wind, color: "#f97316", label: "Jakarta Smog", severity: "Warning", area: "380 km²", detected: "4h ago", action: "Issue air quality advisory and monitor sensor grid" },
  { id: 3, top: "42%", left: "48%", type: "deforestation", icon: TreePine, color: "#a16207", label: "Congo Clearing", severity: "Critical", area: "89 km²", detected: "6h ago", action: "Alert DRC authorities and document satellite evidence" },
  { id: 4, top: "55%", left: "78%", type: "flood", icon: Waves, color: "#3b82f6", label: "Mekong Flood", severity: "Warning", area: "215 km²", detected: "1h ago", action: "Coordinate evacuation support with regional NGOs" },
  { id: 5, top: "20%", left: "58%", type: "fire", icon: Flame, color: "#ef4444", label: "Siberia Fire", severity: "Warning", area: "2,340 km²", detected: "12h ago", action: "Monitor satellite data and track wind direction" },
  { id: 6, top: "62%", left: "35%", type: "deforestation", icon: TreePine, color: "#a16207", label: "Sahel Erosion", severity: "Info", area: "67 km²", detected: "3h ago", action: "Schedule survey drone for documentation" },
  { id: 7, top: "70%", left: "55%", type: "pollution", icon: Wind, color: "#f97316", label: "Lagos Delta", severity: "Critical", area: "128 km²", detected: "30m ago", action: "Emergency containment protocol — alert coast guard" },
  { id: 8, top: "48%", left: "62%", type: "flood", icon: Waves, color: "#3b82f6", label: "Bangladesh Delta", severity: "Warning", area: "520 km²", detected: "8h ago", action: "Pre-position emergency supplies in high-risk zones" },
]

const AI_AGENTS = [
  { name: "SatWatch-Alpha", type: "Satellite Monitor", status: "Active", task: "Scanning Amazon Grid B-7", updated: "2 min ago", statusColor: "#22c55e" },
  { name: "FireGuard-7", type: "Fire Detection", status: "Alert", task: "Wildfire confirmed — Pará State", updated: "Just now", statusColor: "#ef4444" },
  { name: "DeforestBot-3", type: "Forest Monitor", status: "Analyzing", task: "Cross-referencing NDVI data", updated: "5 min ago", statusColor: "#f59e0b" },
  { name: "PollutionScan", type: "Air Quality", status: "Active", task: "Monitoring 47 sensor nodes", updated: "1 min ago", statusColor: "#22c55e" },
]

const FIELD_REPORTS = [
  { reporter: "Amara Diallo", initials: "AD", location: "Sahel Zone, Mali", type: "Deforestation", status: "Pending", submitted: "12 min ago" },
  { reporter: "Carlos Mendes", initials: "CM", location: "Amazon Basin, Brazil", type: "Wildfire", status: "Verified", submitted: "34 min ago" },
  { reporter: "Li Wei", initials: "LW", location: "Mekong Delta, Vietnam", type: "Flooding", status: "Escalated", submitted: "1h ago" },
  { reporter: "Fatima Al-Hassan", initials: "FA", location: "Congo Forest, DRC", type: "Illegal Mining", status: "Pending", submitted: "2h ago" },
  { reporter: "Ivan Petrov", initials: "IP", location: "Siberian Tundra, Russia", type: "Pollution", status: "Verified", submitted: "3h ago" },
  { reporter: "Siti Rahayu", initials: "SR", location: "Borneo, Indonesia", type: "Deforestation", status: "Escalated", submitted: "4h ago" },
]

const OPERATIONS = [
  { name: "Operation Green Shield", ngo: "GreenPeace Tech", region: "Amazon Basin", progress: 68, teams: 4, started: "Mar 12", status: "Active" },
  { name: "Congo Forest Watch", ngo: "WWF Digital", region: "Congo Forest", progress: 41, teams: 7, started: "Mar 8", status: "Active" },
  { name: "Mekong Flood Response", ngo: "ReForest Now", region: "Mekong Delta", progress: 83, teams: 12, started: "Mar 1", status: "Critical" },
]

const RISK_BARS = [
  { day: "Mon", risk: 40 }, { day: "Tue", risk: 65 }, { day: "Wed", risk: 55 },
  { day: "Thu", risk: 80 }, { day: "Fri", risk: 73 }, { day: "Sat", risk: 90 }, { day: "Sun", risk: 60 },
]

// ── Component ──────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({ crises: 47, km2: 2847, reports: 183, accuracy: 94.7 })
  const [alerts, setAlerts] = useState(INITIAL_ALERTS)
  const [selectedHotspot, setSelectedHotspot] = useState<typeof HOTSPOTS[0] | null>(null)
  const [agents, setAgents] = useState(AI_AGENTS)
  const [pulsing, setPulsing] = useState<number[]>([])
  const alertIdRef = useRef(100)
  const poolIdx = useRef(0)

  // Live simulations
  useEffect(() => {
    // Add new alert every 8s
    const alertInterval = setInterval(() => {
      const pool = NEW_ALERT_POOL[poolIdx.current % NEW_ALERT_POOL.length]
      poolIdx.current++
      alertIdRef.current++
      setAlerts(prev => [
        { ...pool, id: alertIdRef.current, mins: 0, isNew: true } as any,
        ...prev.slice(0, 9),
      ])
    }, 8000)

    // Tick stats every 12s
    const statsInterval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        crises: prev.crises + (Math.random() > 0.5 ? 1 : 0),
        reports: prev.reports + Math.floor(Math.random() * 3),
      }))
    }, 12000)

    // Cycle agent status every 15s
    const agentInterval = setInterval(() => {
      setAgents(prev => {
        const updated = [...prev]
        const i = Math.floor(Math.random() * updated.length)
        const statuses = ["Active", "Analyzing", "Alert"]
        updated[i] = { ...updated[i], status: statuses[Math.floor(Math.random() * statuses.length)], updated: "Just now" }
        return updated
      })
    }, 15000)

    // Pulse random hotspot every 5s
    const pulseInterval = setInterval(() => {
      const id = HOTSPOTS[Math.floor(Math.random() * HOTSPOTS.length)].id
      setPulsing([id])
      setTimeout(() => setPulsing([]), 2000)
    }, 5000)

    return () => {
      clearInterval(alertInterval)
      clearInterval(statsInterval)
      clearInterval(agentInterval)
      clearInterval(pulseInterval)
    }
  }, [])

  const getSeverityColor = (s: string) => {
    if (s === "Critical") return "destructive"
    if (s === "Warning") return "outline"
    return "secondary"
  }

  const getStatusBadge = (s: string) => {
    if (s === "Pending") return { bg: "oklch(0.75 0.15 80 / 0.15)", color: "oklch(0.75 0.15 80)", label: "Pending" }
    if (s === "Verified") return { bg: "oklch(0.6731 0.1624 144.2083 / 0.15)", color: "oklch(0.6731 0.1624 144.2083)", label: "Verified" }
    return { bg: "oklch(0.5386 0.1937 26.7249 / 0.15)", color: "oklch(0.5386 0.1937 26.7249)", label: "Escalated" }
  }

  return (
    <div className="p-6 space-y-6">

      {/* ── Top Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Crises", value: stats.crises, sub: "+3 since yesterday", icon: AlertTriangle, accent: "#ef4444", bg: "oklch(0.5386 0.1937 26.7249 / 0.1)" },
          { label: "Areas Monitored", value: `${stats.km2.toLocaleString()} km²`, sub: "across 12 regions", icon: Map, accent: "oklch(0.6731 0.1624 144.2083)", bg: "oklch(0.6731 0.1624 144.2083 / 0.1)" },
          { label: "Citizen Reports Today", value: stats.reports, sub: "↑ 23% vs last week", icon: Users, accent: "oklch(0.65 0.15 230)", bg: "oklch(0.65 0.15 230 / 0.1)" },
          { label: "AI Accuracy", value: `${stats.accuracy}%`, sub: "based on last 30 days", icon: Brain, accent: "oklch(0.75 0.15 80)", bg: "oklch(0.75 0.15 80 / 0.1)" },
        ].map((s) => (
          <Card key={s.label} className="relative overflow-hidden">
            <CardContent className="pt-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                  <p className="text-2xl font-bold font-sans" style={{ color: s.accent }}>{s.value}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">{s.sub}</p>
                </div>
                <div className="size-9 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>
                  <s.icon className="size-4" style={{ color: s.accent }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Map + Alerts ── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Crisis Map Preview */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Map className="size-4 text-primary" />
                Crisis Map — Live
                <span className="flex items-center gap-1 ml-1">
                  <span className="size-1.5 rounded-full bg-primary animate-blink-live" style={{ boxShadow: "0 0 6px oklch(0.6731 0.1624 144.2083)" }} />
                  <span className="text-[10px] text-primary font-mono font-semibold">LIVE</span>
                </span>
              </CardTitle>
              <Button variant="ghost" size="sm" className="text-xs gap-1 h-7" onClick={() => navigate("/map")}>
                Open Full Map <ChevronRight className="size-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* Map container */}
            <div
              className="relative h-72 overflow-hidden rounded-b-xl"
              style={{
                background: `
                  radial-gradient(ellipse 60% 50% at 30% 40%, oklch(0.25 0.05 200) 0%, transparent 60%),
                  radial-gradient(ellipse 40% 60% at 70% 60%, oklch(0.22 0.04 170) 0%, transparent 50%),
                  radial-gradient(ellipse 80% 80% at 50% 50%, oklch(0.20 0.03 160) 0%, transparent 70%),
                  oklch(0.18 0.025 155)
                `,
              }}
            >
              {/* Grid overlay */}
              <div className="absolute inset-0 opacity-[0.06]" style={{
                backgroundImage: `repeating-linear-gradient(0deg, white 0, white 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, white 0, white 1px, transparent 1px, transparent 40px)`,
              }} />

              {/* Hotspots */}
              {HOTSPOTS.map((h) => {
                const isPulsing = pulsing.includes(h.id)
                return (
                  <Sheet key={h.id}>
                    <SheetTrigger asChild>
                      <button
                        className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                        style={{ top: h.top, left: h.left }}
                        onClick={() => setSelectedHotspot(h)}
                      >
                        <div className="relative size-8 flex items-center justify-center">
                          {/* Pulse rings */}
                          <span
                            className="absolute inset-0 rounded-full"
                            style={{
                              background: h.color + "33",
                              animation: `pulse-ring ${isPulsing ? "0.8s" : "2s"} ease-out infinite`,
                            }}
                          />
                          <span
                            className="absolute inset-1 rounded-full"
                            style={{ background: h.color + "22", animation: "pulse-ring 2s 0.5s ease-out infinite" }}
                          />
                          {/* Inner dot */}
                          <div
                            className="size-5 rounded-full flex items-center justify-center transition-transform group-hover:scale-125"
                            style={{ background: h.color + "dd", boxShadow: `0 0 10px ${h.color}66` }}
                          >
                            <h.icon className="size-3 text-white" />
                          </div>
                        </div>
                      </button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-[340px]">
                      <SheetHeader>
                        <SheetTitle className="flex items-center gap-2 text-base">
                          <h.icon className="size-4" style={{ color: h.color }} />
                          {h.label}
                        </SheetTitle>
                      </SheetHeader>
                      <div className="mt-4 space-y-4">
                        <div className="flex gap-2 flex-wrap">
                          <Badge variant="destructive" className="text-xs">{h.severity}</Badge>
                          <Badge variant="outline" className="text-xs">{h.type}</Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between"><span className="text-muted-foreground">Area affected</span><span className="font-mono font-semibold">{h.area}</span></div>
                          <div className="flex justify-between"><span className="text-muted-foreground">Detected</span><span className="font-mono">{h.detected}</span></div>
                          <Separator />
                          <div>
                            <p className="text-muted-foreground text-xs mb-1">Recommended Action</p>
                            <p className="text-sm leading-relaxed">{h.action}</p>
                          </div>
                        </div>
                        <div className="flex gap-2 pt-2">
                          <Button size="sm" className="flex-1 bg-primary text-primary-foreground text-xs">Dispatch Team</Button>
                          <Button size="sm" variant="outline" className="flex-1 text-xs">Generate AI Report</Button>
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>
                )
              })}

              {/* Legend */}
              <div className="absolute bottom-3 left-3 flex gap-3 text-[10px]">
                {[{ c: "#ef4444", l: "Wildfire" }, { c: "#f97316", l: "Pollution" }, { c: "#a16207", l: "Deforestation" }, { c: "#3b82f6", l: "Flooding" }].map(x => (
                  <div key={x.l} className="flex items-center gap-1 bg-black/40 backdrop-blur-sm rounded px-2 py-1">
                    <span className="size-2 rounded-full" style={{ background: x.c }} />
                    <span className="text-white/80">{x.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alerts Feed */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3 shrink-0">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm">
                <AlertTriangle className="size-4 text-destructive" />
                Alerts Feed
                <span className="flex items-center gap-1 ml-1">
                  <span className="size-1.5 rounded-full bg-primary animate-blink-live" />
                  <span className="text-[10px] text-primary font-mono font-semibold">LIVE</span>
                </span>
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 min-h-0">
            <ScrollArea className="h-[262px] px-4">
              <div className="space-y-2 pb-3">
                {alerts.map((a, i) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-2 p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all"
                    style={{ animation: i === 0 ? "fade-in-up 0.4s ease-out" : undefined }}
                  >
                    <div className="size-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: a.color + "22" }}>
                      <a.icon className="size-3" style={{ color: a.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span
                          className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
                          style={{
                            background: a.severity === "Critical" ? "#ef444422" : a.severity === "Warning" ? "oklch(0.75 0.15 80 / 0.15)" : "oklch(0.65 0.15 230 / 0.15)",
                            color: a.severity === "Critical" ? "#ef4444" : a.severity === "Warning" ? "oklch(0.75 0.15 80)" : "oklch(0.65 0.15 230)",
                          }}
                        >
                          {a.severity}
                        </span>
                      </div>
                      <p className="text-xs font-medium leading-tight truncate">{a.title}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{a.location}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">{a.mins === 0 ? "Just now" : `${a.mins} min ago`}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
          <div className="px-4 py-3 border-t border-border/50">
            <Button variant="ghost" size="sm" className="w-full text-xs gap-1 h-7" onClick={() => navigate("/alerts")}>
              View All Alerts <ChevronRight className="size-3" />
            </Button>
          </div>
        </Card>
      </div>

      {/* ── AI Predictions Row ── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Wildfire Risk Bars */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Flame className="size-4 text-destructive" />
              Wildfire Risk — Next 7 Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-1.5 h-24">
              {RISK_BARS.map((b) => {
                const r = b.risk
                const color = r >= 75 ? "#ef4444" : r >= 50 ? "#f97316" : r >= 30 ? "#f59e0b" : "#22c55e"
                return (
                  <div key={b.day} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full rounded-t-sm transition-all" style={{ height: `${r}%`, background: color + "cc" }} />
                    <span className="text-[9px] text-muted-foreground">{b.day}</span>
                  </div>
                )
              })}
            </div>
            <p className="text-[10px] text-muted-foreground mt-2">Peak risk: Saturday (90/100)</p>
          </CardContent>
        </Card>

        {/* Deforestation Forecast SVG */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TreePine className="size-4" style={{ color: "#a16207" }} />
              Deforestation Forecast — 30 Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <svg viewBox="0 0 200 80" className="w-full h-20">
              <defs>
                <linearGradient id="defGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a16207" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#a16207" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M 0 65 C 20 60, 35 55, 50 50 C 65 45, 75 48, 90 42 C 105 36, 115 30, 130 25 C 145 20, 165 18, 180 14 L 200 10" fill="none" stroke="#a16207" strokeWidth="2" />
              <path d="M 0 65 C 20 60, 35 55, 50 50 C 65 45, 75 48, 90 42 C 105 36, 115 30, 130 25 C 145 20, 165 18, 180 14 L 200 10 L 200 80 L 0 80 Z" fill="url(#defGrad)" />
            </svg>
            <p className="text-xs font-semibold text-destructive">Projected loss: 847 km² in 30 days</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Confidence: 88% · Congo & Amazon hotspots</p>
          </CardContent>
        </Card>

        {/* AI Agents */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Brain className="size-4 text-primary" />
              Active AI Agents
              <Badge variant="outline" className="text-[10px] ml-auto">4 Running</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {agents.map((ag) => (
              <div key={ag.name} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all">
                <span
                  className="size-2 rounded-full shrink-0 animate-blink-live"
                  style={{ background: ag.statusColor, boxShadow: `0 0 6px ${ag.statusColor}88` }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{ag.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{ag.task}</p>
                </div>
                <span className="text-[9px] text-muted-foreground font-mono shrink-0">{ag.updated}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* ── Field Reports Table ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="size-4 text-primary" />
            Recent Field Reports
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reporter</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {FIELD_REPORTS.map((r) => {
                const s = getStatusBadge(r.status)
                return (
                  <TableRow key={r.reporter}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar size="sm">
                          <AvatarFallback className="text-[10px] bg-primary/15 text-primary">{r.initials}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs font-medium">{r.reporter}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <div className="flex items-center gap-1"><MapPin className="size-3" />{r.location}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">{r.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.color }}>{s.label}</span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">{r.submitted}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="h-6 text-[10px] px-2">Review</Button>
                        <Button size="sm" variant="outline" className="h-6 text-[10px] px-2">Approve</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── Active Operations ── */}
      <div>
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Activity className="size-4 text-primary" /> Active Operations
        </h2>
        <div className="grid lg:grid-cols-3 gap-4">
          {OPERATIONS.map((op) => (
            <Card key={op.name}>
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold leading-tight">{op.name}</p>
                    <p className="text-[11px] text-muted-foreground">{op.ngo}</p>
                  </div>
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      background: op.status === "Critical" ? "#ef444422" : "oklch(0.6731 0.1624 144.2083 / 0.15)",
                      color: op.status === "Critical" ? "#ef4444" : "oklch(0.6731 0.1624 144.2083)",
                    }}
                  >
                    {op.status}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <MapPin className="size-3" /> {op.region}
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-mono font-semibold">{op.progress}%</span>
                  </div>
                  <Progress value={op.progress} className="h-1.5" />
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="size-3" /> {op.teams} teams</span>
                  <span className="flex items-center gap-1"><Clock className="size-3" /> Since {op.started}</span>
                </div>
                <Button size="sm" variant="outline" className="w-full h-7 text-xs">View Details</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
