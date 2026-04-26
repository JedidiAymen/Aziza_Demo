import { useState, useEffect } from "react"
import { Flame, Wind, TreePine, Waves, Droplets, SlidersHorizontal, X, Navigation, Radio, AlertTriangle, MapPin, Clock, Crosshair, Download } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"

// ── Mock Data ──────────────────────────────────────────────────────────────────

const HOTSPOTS = [
  { id: 1, top: "28%", left: "20%", type: "fire", icon: Flame, color: "#ef4444", label: "Amazon Wildfire — Pará", severity: "Critical", coords: "-3.4653, -62.2159", area: "142 km²", detected: "2026-04-24 14:32 UTC", status: "Active", confidence: 96, actions: ["Deploy aerial unit", "Alert local brigades", "Document with SAR imagery"] },
  { id: 2, top: "35%", left: "70%", type: "pollution", icon: Wind, color: "#f97316", label: "Jakarta Smog Event", severity: "Warning", coords: "-6.2088, 106.8456", area: "380 km²", detected: "2026-04-24 10:15 UTC", status: "Monitoring", confidence: 82, actions: ["Issue air quality advisory", "Monitor sensor grid", "Notify health authorities"] },
  { id: 3, top: "45%", left: "47%", type: "deforestation", icon: TreePine, color: "#a16207", label: "Congo Basin Clearing", severity: "Critical", coords: "-0.2280, 15.8271", area: "89 km²", detected: "2026-04-23 08:47 UTC", status: "Active", confidence: 91, actions: ["Alert DRC authorities", "Satellite documentation", "NGO coordination call"] },
  { id: 4, top: "52%", left: "76%", type: "flood", icon: Waves, color: "#3b82f6", label: "Mekong Flood — Delta", severity: "Warning", coords: "10.2548, 105.9714", area: "215 km²", detected: "2026-04-24 16:00 UTC", status: "Escalating", confidence: 88, actions: ["Pre-position supplies", "Coordinate evacuations", "Monitor water sensors"] },
  { id: 5, top: "18%", left: "56%", type: "fire", icon: Flame, color: "#ef4444", label: "Siberian Wildfire", severity: "Warning", coords: "63.4305, 102.7310", area: "2,340 km²", detected: "2026-04-22 22:00 UTC", status: "Contained", confidence: 78, actions: ["Satellite monitoring", "Wind direction tracking", "Daily NDVI comparison"] },
  { id: 6, top: "60%", left: "33%", type: "deforestation", icon: TreePine, color: "#a16207", label: "Sahel Erosion Zone", severity: "Info", coords: "14.4974, -14.4524", area: "67 km²", detected: "2026-04-24 06:20 UTC", status: "Monitoring", confidence: 74, actions: ["Schedule drone survey", "Cross-ref NDVI data", "Community alert"] },
  { id: 7, top: "66%", left: "52%", type: "pollution", icon: Wind, color: "#f97316", label: "Lagos Delta Discharge", severity: "Critical", coords: "6.3350, 3.3841", area: "128 km²", detected: "2026-04-24 18:45 UTC", status: "Active", confidence: 94, actions: ["Emergency containment", "Alert coast guard", "Water quality testing"] },
  { id: 8, top: "50%", left: "62%", type: "flood", icon: Waves, color: "#3b82f6", label: "Bangladesh Delta", severity: "Warning", coords: "22.3569, 91.7832", area: "520 km²", detected: "2026-04-23 14:00 UTC", status: "Monitoring", confidence: 85, actions: ["Pre-position emergency kits", "High-risk zone mapping", "Community broadcast"] },
  { id: 9, top: "30%", left: "38%", type: "deforestation", icon: TreePine, color: "#a16207", label: "Cameroon Clearing", severity: "Warning", coords: "3.8480, 11.5021", area: "55 km²", detected: "2026-04-24 09:30 UTC", status: "Monitoring", confidence: 80, actions: ["Ground verification", "Legal documentation", "Authority notification"] },
  { id: 10, top: "72%", left: "22%", type: "flood", icon: Waves, color: "#3b82f6", label: "Patagonia Storm Surge", severity: "Info", coords: "-51.6226, -69.2181", area: "42 km²", detected: "2026-04-24 12:00 UTC", status: "Monitoring", confidence: 65, actions: ["Weather monitoring", "Coastal advisory", "Sensor calibration check"] },
  { id: 11, top: "22%", left: "78%", type: "pollution", icon: Wind, color: "#f97316", label: "Beijing AQI Spike", severity: "Warning", coords: "39.9042, 116.4074", area: "290 km²", detected: "2026-04-24 07:00 UTC", status: "Improving", confidence: 89, actions: ["AQI monitoring", "Emission source tracking", "Health alert broadcast"] },
  { id: 12, top: "40%", left: "85%", type: "fire", icon: Flame, color: "#ef4444", label: "Borneo Peat Fire", severity: "Critical", coords: "1.5533, 110.3592", area: "178 km²", detected: "2026-04-24 11:30 UTC", status: "Active", confidence: 97, actions: ["Fire suppression deployment", "Smoke dispersion model", "Community evacuation"] },
]

const SAT_PASSES = [
  { name: "Sentinel-2A", region: "Amazon North", eta: "in 8 min", coverage: "Brazilian Amazon" },
  { name: "Landsat-9", region: "Congo Basin", eta: "in 23 min", coverage: "Central Africa" },
  { name: "EcoWatch-SAT-1", region: "SE Asia Grid", eta: "in 41 min", coverage: "Borneo + Sumatra" },
]

const TYPE_CONFIG = [
  { key: "fire", label: "Wildfires", color: "#ef4444", icon: Flame },
  { key: "pollution", label: "Pollution Zones", color: "#f97316", icon: Wind },
  { key: "deforestation", label: "Deforestation", color: "#a16207", icon: TreePine },
  { key: "flood", label: "Flooding", color: "#3b82f6", icon: Waves },
  { key: "drought", label: "Drought Risk", color: "#eab308", icon: Droplets },
  { key: "sensors", label: "Sensor Network", color: "#a855f7", icon: Radio },
]

const INCIDENT_COUNTS = { fire: 12, pollution: 8, deforestation: 19, flood: 6, drought: 4, sensors: 0 }

// ── Component ──────────────────────────────────────────────────────────────────

export default function CrisisMapPage() {
  const [layers, setLayers] = useState<Record<string, boolean>>({ fire: true, pollution: true, deforestation: true, flood: true, drought: false, sensors: false })
  const [selected, setSelected] = useState<typeof HOTSPOTS[0] | null>(null)
  const [pulsing, setPulsing] = useState<number[]>([])
  const [region, setRegion] = useState("all")
  const [severity, setSeverity] = useState("all")
  const [search, setSearch] = useState("")

  useEffect(() => {
    const interval = setInterval(() => {
      const id = HOTSPOTS[Math.floor(Math.random() * HOTSPOTS.length)].id
      setPulsing([id])
      setTimeout(() => setPulsing([]), 2500)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const visibleHotspots = HOTSPOTS.filter(h => {
    if (!layers[h.type]) return false
    if (severity !== "all" && h.severity !== severity) return false
    if (search && !h.label.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const totalActive = Object.entries(INCIDENT_COUNTS).reduce((a, [k, v]) => a + (layers[k] ? v : 0), 0)

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 56px)" }}>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border/50 bg-card/50 backdrop-blur-sm shrink-0 flex-wrap">
        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="h-8 w-40 text-xs"><SelectValue placeholder="All Regions" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            <SelectItem value="amazon">Amazon Basin</SelectItem>
            <SelectItem value="congo">Congo Forest</SelectItem>
            <SelectItem value="sea">Southeast Asia</SelectItem>
            <SelectItem value="sahel">Sahel Zone</SelectItem>
            <SelectItem value="siberia">Siberian Tundra</SelectItem>
            <SelectItem value="mekong">Mekong Delta</SelectItem>
          </SelectContent>
        </Select>
        <Select value={severity} onValueChange={setSeverity}>
          <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="All Severity" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="Critical">Critical</SelectItem>
            <SelectItem value="Warning">Warning</SelectItem>
            <SelectItem value="Info">Info</SelectItem>
          </SelectContent>
        </Select>
        <div className="relative">
          <Input
            className="h-8 w-48 text-xs pl-7"
            placeholder="Search incidents..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <Crosshair className="absolute left-2 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
        </div>
        <Button size="sm" variant="outline" className="h-8 text-xs gap-1 ml-auto" onClick={() => { }}>
          <Download className="size-3.5" /> Export Data
        </Button>
      </div>

      {/* Map Area */}
      <div className="relative flex-1 overflow-hidden">

        {/* Map Background */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 70% 50% at 35% 45%, oklch(0.22 0.05 200) 0%, transparent 55%),
              radial-gradient(ellipse 50% 60% at 70% 55%, oklch(0.20 0.04 170) 0%, transparent 50%),
              radial-gradient(ellipse 40% 40% at 20% 75%, oklch(0.18 0.04 160) 0%, transparent 45%),
              radial-gradient(ellipse 60% 40% at 80% 25%, oklch(0.19 0.03 185) 0%, transparent 50%),
              oklch(0.16 0.025 155)
            `,
          }}
        >
          {/* Coordinate grid */}
          <div className="absolute inset-0 opacity-[0.05]" style={{
            backgroundImage: `repeating-linear-gradient(0deg, white 0, white 1px, transparent 1px, transparent 50px), repeating-linear-gradient(90deg, white 0, white 1px, transparent 1px, transparent 50px)`,
          }} />
          {/* Latitude labels */}
          {["60°N", "30°N", "0°", "30°S", "60°S"].map((l, i) => (
            <span key={l} className="absolute left-2 text-[9px] text-white/20 font-mono" style={{ top: `${i * 22 + 5}%` }}>{l}</span>
          ))}
          {["120°W", "60°W", "0°", "60°E", "120°E"].map((l, i) => (
            <span key={l} className="absolute bottom-2 text-[9px] text-white/20 font-mono" style={{ left: `${i * 22 + 3}%` }}>{l}</span>
          ))}
        </div>

        {/* Hotspots */}
        {visibleHotspots.map((h) => {
          const isPulsing = pulsing.includes(h.id)
          const isSelected = selected?.id === h.id
          return (
            <button
              key={h.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 group"
              style={{ top: h.top, left: h.left, zIndex: isSelected ? 20 : 10 }}
              onClick={() => setSelected(selected?.id === h.id ? null : h)}
              title={h.label}
            >
              <div className="relative size-10 flex items-center justify-center">
                <span
                  className="absolute inset-0 rounded-full"
                  style={{ background: h.color + "33", animation: `pulse-ring ${isPulsing ? "0.7s" : "2.2s"} ease-out infinite` }}
                />
                {isPulsing && (
                  <span className="absolute inset-[-6px] rounded-full" style={{ background: h.color + "15", animation: "pulse-ring 0.7s 0.2s ease-out infinite" }} />
                )}
                <div
                  className="size-6 rounded-full flex items-center justify-center transition-transform group-hover:scale-125"
                  style={{
                    background: h.color + (isSelected ? "ff" : "cc"),
                    boxShadow: `0 0 ${isSelected ? "16px" : "8px"} ${h.color}${isSelected ? "aa" : "55"}`,
                    transform: isSelected ? "scale(1.2)" : undefined,
                  }}
                >
                  <h.icon className="size-3.5 text-white" />
                </div>
              </div>
              {/* Hover tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap z-30">
                <div className="bg-card/95 backdrop-blur-sm border border-border/50 rounded-lg px-2.5 py-1.5 shadow-xl text-left">
                  <p className="text-[11px] font-semibold">{h.label}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">{h.coords}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="text-[9px] px-1.5 py-px rounded-full font-semibold" style={{ background: "#ef444422", color: "#ef4444" }}>{h.severity}</span>
                    <span className="text-[9px] text-muted-foreground">· {h.detected.slice(-12)}</span>
                  </div>
                </div>
                <div className="size-2 bg-card/95 border-b border-r border-border/50 rotate-45 mx-auto -mt-1" />
              </div>
            </button>
          )
        })}

        {/* Layer Control Panel (top-left) */}
        <Card className="absolute top-3 left-3 w-52 z-20 shadow-xl bg-card/90 backdrop-blur-sm">
          <CardHeader className="pb-2 pt-3">
            <CardTitle className="text-xs flex items-center gap-2">
              <SlidersHorizontal className="size-3.5 text-primary" /> Map Layers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pb-3">
            {TYPE_CONFIG.map((t) => (
              <div key={t.key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-3 rounded-full shrink-0" style={{ background: t.color }} />
                  <Label className="text-xs cursor-pointer">{t.label}</Label>
                </div>
                <Switch
                  size="sm"
                  checked={layers[t.key]}
                  onCheckedChange={v => setLayers(prev => ({ ...prev, [t.key]: v }))}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Incident Counts (top-right) */}
        <Card className="absolute top-3 right-3 w-44 z-20 shadow-xl bg-card/90 backdrop-blur-sm">
          <CardHeader className="pb-2 pt-3">
            <CardTitle className="text-xs">Active Incidents</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 pb-3">
            {TYPE_CONFIG.slice(0, 4).map((t) => (
              <div key={t.key} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ background: t.color }} />
                  <span className="text-muted-foreground">{t.label.split(" ")[0]}</span>
                </div>
                <span className="font-mono font-semibold">{layers[t.key] ? INCIDENT_COUNTS[t.key as keyof typeof INCIDENT_COUNTS] : "–"}</span>
              </div>
            ))}
            <Separator className="my-1" />
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">Total</span>
              <span className="font-mono font-bold text-primary">{totalActive}</span>
            </div>
          </CardContent>
        </Card>

        {/* Satellite Passes (right side) */}
        <Card className="absolute top-3 right-48 w-52 z-20 shadow-xl bg-card/90 backdrop-blur-sm">
          <CardHeader className="pb-2 pt-3">
            <CardTitle className="text-xs flex items-center gap-2">
              <Navigation className="size-3.5 text-primary" /> Satellite Passes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pb-3">
            {SAT_PASSES.map((s) => (
              <div key={s.name} className="rounded-lg bg-muted/40 p-2">
                <p className="text-[11px] font-semibold">{s.name}</p>
                <p className="text-[10px] text-muted-foreground">{s.coverage}</p>
                <p className="text-[10px] text-primary font-mono font-semibold">{s.eta}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Bottom Detail Panel */}
        {selected && (
          <div
            className="absolute bottom-0 left-0 right-0 z-30 animate-slide-up"
            style={{ background: "var(--card)" }}
          >
            <div className="border-t border-border/50 p-4">
              <div className="max-w-5xl mx-auto">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl flex items-center justify-center" style={{ background: selected.color + "22" }}>
                      <selected.icon className="size-5" style={{ color: selected.color }} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{selected.label}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge variant="destructive" className="text-[10px] h-4 px-1.5">{selected.severity}</Badge>
                        <span className="text-[11px] text-muted-foreground">{selected.status}</span>
                        <span className="text-[11px] text-muted-foreground font-mono">· AI Confidence: {selected.confidence}%</span>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="size-7" onClick={() => setSelected(null)}>
                    <X className="size-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="md:col-span-2 space-y-2">
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Coordinates", val: selected.coords, icon: MapPin },
                        { label: "Area Affected", val: selected.area, icon: Crosshair },
                        { label: "Detected", val: selected.detected, icon: Clock },
                        { label: "Status", val: selected.status, icon: AlertTriangle },
                      ].map(item => (
                        <div key={item.label} className="rounded-lg bg-muted/40 p-2">
                          <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">{item.label}</p>
                          <p className="text-[11px] font-mono font-semibold">{item.val}</p>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-muted-foreground">AI Confidence</span>
                        <span className="font-mono font-semibold">{selected.confidence}%</span>
                      </div>
                      <Progress value={selected.confidence} className="h-1.5" />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">Recommended Actions</p>
                    <div className="space-y-1.5">
                      {selected.actions.map((a, i) => (
                        <div key={a} className="flex items-center gap-2 text-xs">
                          <span className="size-4 rounded-full bg-primary/20 text-primary text-[9px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                          {a}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 justify-center">
                    <Button size="sm" className="bg-primary text-primary-foreground text-xs">Dispatch Drone</Button>
                    <Button size="sm" variant="outline" className="text-xs">Alert NGO Network</Button>
                    <Button size="sm" variant="ghost" className="text-xs">Generate Report</Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
