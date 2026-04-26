import { useState, useEffect, useRef } from "react"
import { Brain, Flame, TreePine, Wind, Sparkles, Activity, CheckCircle, XCircle, Play, Pause, Eye, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

// ── Mock Data ──────────────────────────────────────────────────────────────────

const INITIAL_AGENTS = [
  { name: "SatWatch-Alpha", type: "Satellite Monitor", status: "Active", task: "Scanning Amazon Grid B-7", last: "2 min ago", statusColor: "#22c55e" },
  { name: "FireGuard-7", type: "Fire Detection", status: "Alert", task: "Wildfire confirmed — Pará State", last: "Just now", statusColor: "#ef4444" },
  { name: "DeforestBot-3", type: "Forest Monitor", status: "Analyzing", task: "Cross-referencing NDVI data", last: "5 min ago", statusColor: "#f59e0b" },
  { name: "PollutionScan", type: "Air Quality", status: "Active", task: "Monitoring 47 sensor nodes", last: "1 min ago", statusColor: "#22c55e" },
  { name: "FloodPredict", type: "Hydrology", status: "Active", task: "Mekong water levels nominal", last: "3 min ago", statusColor: "#22c55e" },
]

const ANOMALIES = [
  { id: "ANM-8041", region: "Amazon Basin", type: "Rapid NDVI Drop", detected: "2026-04-24 14:32", confidence: 96, severity: "Critical", action: "Dispatch satellite + field team", status: "New" },
  { id: "ANM-8040", region: "Congo Forest", type: "Thermal Anomaly", detected: "2026-04-24 12:15", confidence: 88, severity: "Critical", action: "Cross-ref SAR imagery", status: "Under Review" },
  { id: "ANM-8039", region: "Jakarta Metro", type: "AQI Spike", detected: "2026-04-24 10:00", confidence: 82, severity: "Warning", action: "Sensor grid verification", status: "Confirmed" },
  { id: "ANM-8038", region: "Mekong Delta", type: "Water Level Rise +2.3m", detected: "2026-04-24 08:45", confidence: 91, severity: "Warning", action: "Pre-position emergency response", status: "Confirmed" },
  { id: "ANM-8037", region: "Siberian Tundra", type: "Methane Flux Detected", detected: "2026-04-23 22:30", confidence: 74, severity: "Info", action: "Schedule atmospheric probe", status: "Under Review" },
  { id: "ANM-8036", region: "Sahel Zone", type: "Desertification Pattern", detected: "2026-04-23 18:00", confidence: 68, severity: "Info", action: "Long-term trend analysis", status: "Dismissed" },
  { id: "ANM-8035", region: "Lagos Delta", type: "Chemical Discharge", detected: "2026-04-23 14:20", confidence: 94, severity: "Critical", action: "Emergency containment protocol", status: "Confirmed" },
  { id: "ANM-8034", region: "Borneo", type: "Peat Moisture Drop", detected: "2026-04-23 10:10", confidence: 87, severity: "Warning", action: "Fire risk escalation", status: "Under Review" },
]

const WILDFIRE_ZONES = [
  { zone: "Pará State, Brazil", score: 91, trend: "↑" },
  { zone: "East Kalimantan, Indonesia", score: 78, trend: "↑" },
  { zone: "Krasnoyarsk, Russia", score: 64, trend: "→" },
]

const DEFOREST_ZONES = [
  { zone: "Mato Grosso, Brazil", rate: "18.4 km²/day", trend: "↑" },
  { zone: "North Sumatra", rate: "12.1 km²/day", trend: "→" },
  { zone: "Congo Basin, DRC", rate: "8.7 km²/day", trend: "↑" },
]

const POLLUTION_ZONES = [
  { zone: "Jakarta, Indonesia", aqi: 187, level: "Very Unhealthy" },
  { zone: "Beijing Corridor", aqi: 142, level: "Unhealthy" },
  { zone: "Lagos Delta, Nigeria", aqi: 231, level: "Hazardous" },
]

// ── Component ──────────────────────────────────────────────────────────────────

export default function AIInsightsPage() {
  const [agents, setAgents] = useState(INITIAL_AGENTS)
  const [anomalies, setAnomalies] = useState(ANOMALIES)
  const [reportOpen, setReportOpen] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [genProgress, setGenProgress] = useState(0)
  const [reportDone, setReportDone] = useState(false)
  const [modelConfidence, setModelConfidence] = useState(94.7)

  useEffect(() => {
    const interval = setInterval(() => {
      const statuses = [
        { status: "Active", statusColor: "#22c55e", task: "Scanning satellite data" },
        { status: "Analyzing", statusColor: "#f59e0b", task: "Processing NDVI anomalies" },
        { status: "Alert", statusColor: "#ef4444", task: "New incident detected" },
        { status: "Active", statusColor: "#22c55e", task: "Monitoring sensor grid" },
      ]
      setAgents(prev => {
        const updated = [...prev]
        const i = Math.floor(Math.random() * updated.length)
        const s = statuses[Math.floor(Math.random() * statuses.length)]
        updated[i] = { ...updated[i], ...s, last: "Just now" }
        return updated
      })
      setModelConfidence(prev => Math.max(90, Math.min(98, prev + (Math.random() - 0.5) * 0.4)))
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  const handleGenerate = () => {
    setGenerating(true)
    setGenProgress(0)
    setReportDone(false)
    const step = setInterval(() => {
      setGenProgress(prev => {
        if (prev >= 100) {
          clearInterval(step)
          setGenerating(false)
          setReportDone(true)
          return 100
        }
        return prev + 3
      })
    }, 90)
  }

  const handleConfirmAnomaly = (id: string) => {
    setAnomalies(prev => prev.map(a => a.id === id ? { ...a, status: "Confirmed" } : a))
  }

  const handleDismissAnomaly = (id: string) => {
    setAnomalies(prev => prev.map(a => a.id === id ? { ...a, status: "Dismissed" } : a))
  }

  const statusBadge = (s: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      New: { bg: "oklch(0.65 0.15 230 / 0.15)", color: "oklch(0.65 0.15 230)" },
      "Under Review": { bg: "oklch(0.75 0.15 80 / 0.15)", color: "oklch(0.75 0.15 80)" },
      Confirmed: { bg: "oklch(0.5386 0.1937 26.7249 / 0.15)", color: "#ef4444" },
      Dismissed: { bg: "oklch(0.5 0 0 / 0.1)", color: "oklch(0.55 0 0)" },
    }
    return map[s] ?? map.New
  }

  return (
    <div className="p-6 space-y-6">

      {/* ── Engine Status ── */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            {/* Status */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="size-10 rounded-xl bg-primary/15 flex items-center justify-center">
                <Brain className="size-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="size-2 rounded-full bg-primary animate-blink-live" style={{ boxShadow: "0 0 6px oklch(0.6731 0.1624 144.2083)" }} />
                  <span className="text-xs font-bold text-primary">OPERATIONAL</span>
                </div>
                <p className="text-[11px] text-muted-foreground font-mono">EcoWatch-ML v3.1 · Transformer + GNN Hybrid</p>
              </div>
            </div>

            <Separator orientation="vertical" className="h-12 hidden md:block" />

            {/* Metrics */}
            <div className="grid grid-cols-4 gap-4 flex-1">
              {[
                { label: "Accuracy", value: "94.7%" }, { label: "Precision", value: "91.2%" },
                { label: "Recall", value: "96.3%" }, { label: "F1 Score", value: "93.7%" },
              ].map(m => (
                <div key={m.label} className="text-center">
                  <p className="text-xl font-bold font-sans text-primary">{m.value}</p>
                  <p className="text-[10px] text-muted-foreground">{m.label}</p>
                </div>
              ))}
            </div>

            <Separator orientation="vertical" className="h-12 hidden md:block" />

            {/* Training info */}
            <div className="shrink-0 text-xs text-muted-foreground space-y-1 min-w-[160px]">
              <p>Last trained: <span className="text-foreground">6 hours ago</span></p>
              <p>Next training: <span className="text-foreground">in 18 hours</span></p>
              <p>Data points: <span className="text-foreground font-mono">847,293</span></p>
              <div className="mt-1.5">
                <div className="flex justify-between text-[10px] mb-1">
                  <span>Model confidence</span>
                  <span className="font-mono">{modelConfidence.toFixed(1)}%</span>
                </div>
                <Progress value={modelConfidence} className="h-1" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Prediction Cards ── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Wildfire Risk Gauge */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2"><Flame className="size-4 text-destructive" />Wildfire Risk Index — 7 Days</CardTitle>
            <CardDescription className="text-xs">Amazon + SE Asia focus regions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Semicircle meter */}
            <div className="flex justify-center">
              <div className="relative w-36 h-20">
                <svg viewBox="0 0 140 80" className="w-full h-full">
                  <path d="M 10 75 A 60 60 0 0 1 130 75" fill="none" stroke="oklch(0.5386 0.1937 26.7249 / 0.15)" strokeWidth="14" strokeLinecap="round" />
                  <path d="M 10 75 A 60 60 0 0 1 130 75" fill="none" stroke="url(#riskGrad)" strokeWidth="14" strokeLinecap="round"
                    strokeDasharray={`${3.14 * 120 * 0.73} ${3.14 * 120 * 0.27}`} />
                  <defs>
                    <linearGradient id="riskGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#22c55e" />
                      <stop offset="50%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                  </defs>
                  <text x="70" y="68" textAnchor="middle" className="text-base font-bold" fill="var(--foreground)" fontSize="20" fontWeight="700">73</text>
                  <text x="70" y="78" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8">HIGH</text>
                </svg>
              </div>
            </div>
            <p className="text-xs text-center text-destructive font-semibold">HIGH RISK — 73/100</p>
            <div className="space-y-2">
              {WILDFIRE_ZONES.map(z => (
                <div key={z.zone} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground truncate">{z.zone}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-destructive" style={{ width: `${z.score}%` }} />
                    </div>
                    <span className="font-mono text-[10px] w-6 text-right">{z.score}</span>
                    <span className="text-destructive text-[10px]">{z.trend}</span>
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" variant="outline" className="w-full h-7 text-xs">View Details</Button>
          </CardContent>
        </Card>

        {/* Deforestation Forecast */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2"><TreePine className="size-4" style={{ color: "#a16207" }} />Deforestation Forecast — 30 Days</CardTitle>
            <CardDescription className="text-xs">Confidence: 88% · NDVI + SAR analysis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <svg viewBox="0 0 200 70" className="w-full">
              <defs>
                <linearGradient id="defFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a16207" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#a16207" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M 0 60 C 15 56, 28 50, 40 45 C 55 39, 65 44, 80 38 C 95 32, 108 24, 122 19 C 136 14, 155 12, 170 8 L 200 4" fill="none" stroke="#a16207" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 0 60 C 15 56, 28 50, 40 45 C 55 39, 65 44, 80 38 C 95 32, 108 24, 122 19 C 136 14, 155 12, 170 8 L 200 4 L 200 70 L 0 70 Z" fill="url(#defFill)" />
              {/* Grid lines */}
              {[17, 34, 52, 70].map(y => <line key={y} x1="0" y1={y} x2="200" y2={y} stroke="var(--border)" strokeWidth="0.5" strokeDasharray="3 3" />)}
            </svg>
            <p className="text-sm font-bold text-destructive">Projected loss: 847 km²</p>
            <p className="text-[11px] text-muted-foreground">in next 30 days across monitored zones</p>
            <div className="space-y-1.5 mt-2">
              {DEFOREST_ZONES.map(z => (
                <div key={z.zone} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground truncate">{z.zone}</span>
                  <span className="font-mono text-[10px] shrink-0 text-destructive font-semibold">{z.rate}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pollution Spread */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2"><Wind className="size-4" style={{ color: "#f97316" }} />Pollution Spread Model — 72h</CardTitle>
            <CardDescription className="text-xs">Wind-driven dispersion forecast</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Wind direction indicator */}
            <div className="flex justify-center">
              <div className="relative size-20">
                <div className="absolute inset-0 rounded-full border-2 border-border/50" />
                <div className="absolute inset-3 rounded-full border border-border/30" />
                {["N", "E", "S", "W"].map((d, i) => (
                  <span key={d} className="absolute text-[10px] text-muted-foreground font-mono font-semibold"
                    style={{ top: i === 0 ? "2px" : i === 2 ? "auto" : "50%", bottom: i === 2 ? "2px" : "auto", left: i === 3 ? "4px" : i === 1 ? "auto" : "50%", right: i === 1 ? "4px" : "auto", transform: (i === 0 || i === 2) ? "translateX(-50%)" : "translateY(-50%)" }}
                  >
                    {d}
                  </span>
                ))}
                {/* Wind arrow */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative size-1.5 bg-orange-400 rounded-full">
                    <div className="absolute w-px h-8 bg-orange-400 left-1/2 -translate-x-1/2 -top-8 origin-bottom" style={{ transform: "rotate(-35deg) translateX(-50%)" }} />
                    <div className="absolute w-0 h-0 border-l-2 border-r-2 border-b-4 border-l-transparent border-r-transparent border-b-orange-400 left-1/2" style={{ top: "-34px", transform: "rotate(-35deg) translateX(-50%)" }} />
                  </div>
                </div>
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-5 text-[9px] text-muted-foreground">NW 14km/h</span>
              </div>
            </div>
            <div className="space-y-1.5 mt-4">
              {POLLUTION_ZONES.map(z => (
                <div key={z.zone} className="flex items-center justify-between text-xs rounded-lg bg-muted/30 px-2 py-1.5">
                  <span className="text-muted-foreground truncate">{z.zone}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono font-semibold" style={{ color: z.aqi > 200 ? "#ef4444" : "#f97316" }}>{z.aqi}</span>
                    <span className="text-[9px] text-muted-foreground">{z.level}</span>
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" variant="outline" className="w-full h-7 text-xs gap-1">
              <AlertTriangle className="size-3" /> Alert Communities
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ── AI Agents Table ── */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="size-4 text-primary" /> Active AI Agents
              <Badge variant="outline" className="text-[10px]">5 Running</Badge>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Agent</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current Task</TableHead>
                <TableHead>Last Action</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.map(ag => (
                <TableRow key={ag.name}>
                  <TableCell className="font-mono text-xs font-semibold">{ag.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{ag.type}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full animate-blink-live" style={{ background: ag.statusColor, boxShadow: `0 0 5px ${ag.statusColor}88` }} />
                      <span className="text-xs">{ag.status}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs max-w-[200px] truncate">{ag.task}</TableCell>
                  <TableCell className="text-[11px] text-muted-foreground font-mono">{ag.last}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px] gap-1">
                        <Pause className="size-3" />Pause
                      </Button>
                      <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px] gap-1">
                        <Eye className="size-3" />View
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── Anomaly Detection Table ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <AlertTriangle className="size-4 text-destructive" />
            Detected Anomalies
            <span className="flex items-center gap-1 ml-1">
              <span className="size-1.5 rounded-full bg-primary animate-blink-live" />
              <span className="text-[10px] text-primary font-mono font-semibold">LIVE</span>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Detected</TableHead>
                <TableHead>Confidence</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {anomalies.map(a => {
                const s = statusBadge(a.status)
                return (
                  <TableRow key={a.id} className={a.status === "Dismissed" ? "opacity-50" : undefined}>
                    <TableCell className="font-mono text-[11px]">{a.id}</TableCell>
                    <TableCell className="text-xs">{a.region}</TableCell>
                    <TableCell className="text-xs font-medium">{a.type}</TableCell>
                    <TableCell className="text-[11px] text-muted-foreground font-mono">{a.detected.slice(-8)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <div className="w-12 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${a.confidence}%` }} />
                        </div>
                        <span className="text-[10px] font-mono">{a.confidence}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{
                        background: a.severity === "Critical" ? "#ef444422" : a.severity === "Warning" ? "oklch(0.75 0.15 80 / 0.15)" : "oklch(0.65 0.15 230 / 0.15)",
                        color: a.severity === "Critical" ? "#ef4444" : a.severity === "Warning" ? "oklch(0.75 0.15 80)" : "oklch(0.65 0.15 230)",
                      }}>
                        {a.severity}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.color }}>{a.status}</span>
                    </TableCell>
                    <TableCell>
                      {a.status !== "Confirmed" && a.status !== "Dismissed" && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" className="h-6 px-2 text-[10px]" onClick={() => handleConfirmAnomaly(a.id)}>Confirm</Button>
                          <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={() => handleDismissAnomaly(a.id)}>Dismiss</Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── Generate Report ── */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-primary/15 flex items-center justify-center">
                <Sparkles className="size-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">Generate Intelligence Report</p>
                <p className="text-[11px] text-muted-foreground">AI-powered analysis across all data sources</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 flex-1">
              <Select defaultValue="amazon">
                <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="amazon">Amazon Basin</SelectItem>
                  <SelectItem value="congo">Congo Forest</SelectItem>
                  <SelectItem value="sea">SE Asia</SelectItem>
                  <SelectItem value="global">Global</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="crisis">
                <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="crisis">Crisis Summary</SelectItem>
                  <SelectItem value="deforest">Deforestation Analysis</SelectItem>
                  <SelectItem value="pollution">Pollution Assessment</SelectItem>
                  <SelectItem value="audit">Comprehensive Audit</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Switch size="sm" defaultChecked id="aiPred" />
                <Label htmlFor="aiPred" className="text-xs cursor-pointer">AI Predictions</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch size="sm" defaultChecked id="satImg" />
                <Label htmlFor="satImg" className="text-xs cursor-pointer">Satellite Imagery</Label>
              </div>
            </div>

            <Dialog open={reportOpen} onOpenChange={setReportOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-primary text-primary-foreground gap-2 shrink-0" onClick={() => { setReportOpen(true); handleGenerate() }}>
                  <Sparkles className="size-3.5" /> Generate Report
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-sm">
                    <Sparkles className="size-4 text-primary" /> Intelligence Report
                  </DialogTitle>
                </DialogHeader>

                {generating && (
                  <div className="py-8 text-center space-y-4">
                    <div className="size-12 rounded-full bg-primary/15 flex items-center justify-center mx-auto">
                      <Brain className="size-6 text-primary animate-spin-slow" />
                    </div>
                    <p className="text-sm font-semibold">AI is analyzing 2,847 data points...</p>
                    <Progress value={genProgress} className="h-2" />
                    <p className="text-[11px] text-muted-foreground">{genProgress}% complete</p>
                  </div>
                )}

                {reportDone && (
                  <div className="space-y-3 py-2">
                    <div className="flex items-center gap-2 text-primary">
                      <CheckCircle className="size-4" />
                      <span className="text-sm font-semibold">Report Ready</span>
                    </div>
                    {[
                      { title: "Executive Summary", content: "47 active incidents across 12 monitored regions. Critical escalation detected in Amazon Basin (+3 incidents in 24h). AI confidence: 94.7%." },
                      { title: "Top Threats", content: "1. Amazon wildfire expansion (Pará) · 2. Lagos Delta chemical discharge · 3. Congo Basin illegal clearing" },
                      { title: "AI Forecast", content: "Wildfire risk peaks Saturday (90/100). Deforestation rate: 847 km² projected over 30 days. Mekong flood risk remains elevated." },
                      { title: "Recommended Actions", content: "Deploy aerial units to Amazon Grid B-7. Escalate Congo coordination to DRC authorities. Pre-position flood response in Mekong Delta." },
                    ].map(s => (
                      <div key={s.title} className="rounded-lg bg-muted/30 p-3">
                        <p className="text-xs font-semibold mb-1">{s.title}</p>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{s.content}</p>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" className="flex-1 bg-primary text-primary-foreground text-xs">Download PDF</Button>
                      <Button size="sm" variant="outline" className="flex-1 text-xs">Share with Network</Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
