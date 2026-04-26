import { useState, useEffect, useRef } from "react"
import { Flame, Wind, TreePine, Waves, AlertTriangle, Clock, MapPin, Users, CheckCircle, Bell, Filter, Download, Search, X, ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Select as SelectSimple } from "@/components/ui/select"

// ── Mock Data ──────────────────────────────────────────────────────────────────

type Alert = {
  id: number
  severity: "Critical" | "Warning" | "Info"
  title: string
  description: string
  region: string
  type: string
  icon: any
  color: string
  timestamp: string
  coords: string
  team: string
  acknowledged: boolean
  dispatched: boolean
  isNew?: boolean
  timeline?: { time: string; event: string }[]
}

const INITIAL_ALERTS: Alert[] = [
  { id: 1, severity: "Critical", title: "Wildfire Detected — Eastern Amazon", description: "Satellite thermal scan confirmed active fire at 142 km² expanding northeast. Wind speed 24 km/h escalating risk.", region: "Amazon Basin", type: "Wildfire", icon: Flame, color: "#ef4444", timestamp: "2 min ago", coords: "-3.4653, -62.2159", team: "Amazon Response Team", acknowledged: false, dispatched: false, timeline: [{ time: "14:32 UTC", event: "Satellite detection triggered" }, { time: "14:33 UTC", event: "AI confidence threshold reached (96%)" }, { time: "14:35 UTC", event: "Alert dispatched to coordinators" }] },
  { id: 2, severity: "Critical", title: "Toxic Discharge — Lagos Delta", description: "Chemical discharge detected via water quality sensors. AQI in surrounding 128 km² exceeds safe thresholds.", region: "Lagos Delta", type: "Pollution", icon: Wind, color: "#ef4444", timestamp: "18 min ago", coords: "6.3350, 3.3841", team: "West Africa Environmental Unit", acknowledged: false, dispatched: false, timeline: [{ time: "14:15 UTC", event: "Sensor network alert triggered" }, { time: "14:17 UTC", event: "Satellite cross-reference confirmed" }] },
  { id: 3, severity: "Critical", title: "Illegal Deforestation — Congo Basin", description: "Coordinated clearing detected across 89 km² at 6 separate sites. Night-time activity pattern suggests coordinated operation.", region: "Congo Forest", type: "Deforestation", icon: TreePine, color: "#ef4444", timestamp: "45 min ago", coords: "-0.2280, 15.8271", team: "Congo Forest Protection", acknowledged: true, dispatched: false, timeline: [{ time: "13:45 UTC", event: "NDVI anomaly flagged" }, { time: "13:52 UTC", event: "SAR imagery confirmed clearing" }, { time: "14:10 UTC", event: "Alert acknowledged by coordinator" }] },
  { id: 4, severity: "Warning", title: "Air Quality Threshold Exceeded — Jakarta", description: "PM2.5 concentration at 187 μg/m³, exceeding WHO guidelines by 7.5x. Affecting urban population of 34M.", region: "SE Asia", type: "Pollution", icon: Wind, color: "#f97316", timestamp: "1h ago", coords: "-6.2088, 106.8456", team: "SE Asia Monitor Team", acknowledged: false, dispatched: false, timeline: [{ time: "13:00 UTC", event: "AQI sensor alert" }] },
  { id: 5, severity: "Warning", title: "Flash Flood Risk — Mekong Delta", description: "Upstream water levels 2.3m above seasonal norm. Flood probability 88% within 72 hours for downstream zones.", region: "Mekong Delta", type: "Flooding", icon: Waves, color: "#f97316", timestamp: "1.5h ago", coords: "10.2548, 105.9714", team: "Mekong Rapid Response", acknowledged: true, dispatched: true, timeline: [{ time: "12:30 UTC", event: "Hydrological sensor alert" }, { time: "12:45 UTC", event: "AI forecast: 88% flood probability" }, { time: "13:00 UTC", event: "Alert escalated to coordinator" }] },
  { id: 6, severity: "Warning", title: "NDVI Drop — Sahel Zone", description: "Vegetation index dropped 34% in 14-day comparison. Indicative of early-stage desertification or illegal grazing.", region: "Sahel Zone", type: "Deforestation", icon: TreePine, color: "#f97316", timestamp: "2h ago", coords: "14.4974, -14.4524", team: "Sahel Watch Network", acknowledged: false, dispatched: false, timeline: [{ time: "12:00 UTC", event: "NDVI comparison flagged" }] },
  { id: 7, severity: "Warning", title: "Coral Bleaching Event — Indonesian Reef", description: "Sea surface temperature +2.4°C above seasonal baseline detected across 380 km² reef system.", region: "Indonesia", type: "Marine", icon: Waves, color: "#f97316", timestamp: "3h ago", coords: "1.5533, 110.3592", team: "OceanWatch Indonesia", acknowledged: true, dispatched: false, timeline: [{ time: "11:00 UTC", event: "SST satellite reading flagged" }] },
  { id: 8, severity: "Info", title: "Wildfire Contained — Patagonia", description: "Previously active wildfire zone now fully contained. 18-day suppression effort successful. Area: 2,100 km².", region: "Patagonia", type: "Wildfire", icon: CheckCircle, color: "#3b82f6", timestamp: "4h ago", coords: "-51.6226, -69.2181", team: "Patagonia Emergency", acknowledged: true, dispatched: false, timeline: [{ time: "10:15 UTC", event: "Containment confirmed by field team" }] },
  { id: 9, severity: "Info", title: "Satellite Pass Completed — Siberian Grid", description: "Sentinel-2A pass completed. 14,200 km² of Siberian tundra scanned. 3 new NDVI anomalies flagged for review.", region: "Siberian Tundra", type: "Data", icon: AlertTriangle, color: "#3b82f6", timestamp: "5h ago", coords: "63.4305, 102.7310", team: "Siberia Monitor", acknowledged: true, dispatched: false, timeline: [{ time: "09:00 UTC", event: "Satellite pass completed" }] },
  { id: 10, severity: "Info", title: "Volunteer Team Deployed — Sumatra", description: "12 field volunteers successfully deployed to deforestation monitoring zone near Riau Province.", region: "Indonesia", type: "Operations", icon: Users, color: "#3b82f6", timestamp: "6h ago", coords: "0.5897, 101.3431", team: "ReForest Now Sumatra", acknowledged: true, dispatched: true, timeline: [{ time: "08:00 UTC", event: "Team deployment confirmed" }] },
]

const NEW_ALERTS_POOL: Omit<Alert, "id" | "acknowledged" | "dispatched">[] = [
  { severity: "Critical", title: "New Fire Hotspot — Borneo Peat", description: "Peat fire spreading in carbon-dense zone. Immediate response required.", region: "Borneo", type: "Wildfire", icon: Flame, color: "#ef4444", timestamp: "Just now", coords: "1.5533, 110.3592", team: "Borneo Response Unit", timeline: [] },
  { severity: "Warning", title: "Smoke Plume Expanding — Cerrado", description: "Wildfire smoke plume now affecting 290 km² downwind. Communities at risk.", region: "Brazil", type: "Pollution", icon: Wind, color: "#f97316", timestamp: "Just now", coords: "-15.7801, -47.9292", team: "Brazil Central Team", timeline: [] },
  { severity: "Info", title: "Drone Survey Complete — Congo", description: "Drone documentation of deforestation zone completed. 340 images captured.", region: "Congo Forest", type: "Operations", icon: CheckCircle, color: "#3b82f6", timestamp: "Just now", coords: "-0.2280, 15.8271", team: "Congo Forest Protection", timeline: [] },
]

const MOCK_TEAMS = ["Amazon Response Team", "West Africa Environmental Unit", "Congo Forest Protection", "SE Asia Monitor Team", "Mekong Rapid Response", "Patagonia Emergency", "Borneo Response Unit"]
const MOCK_ASSETS = ["Drone Unit Alpha", "Drone Unit Beta", "Field Team Bravo", "Field Team Charlie", "Emergency Vehicle 3", "Marine Unit 7"]

// ── Component ──────────────────────────────────────────────────────────────────

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS)
  const [activeTab, setActiveTab] = useState("all")
  const [search, setSearch] = useState("")
  const [regionFilter, setRegionFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [toast, setToast] = useState<string | null>(null)
  const [selectedAssets, setSelectedAssets] = useState<string[]>([])
  const alertIdRef = useRef(200)
  const poolRef = useRef(0)

  useEffect(() => {
    const interval = setInterval(() => {
      const pool = NEW_ALERTS_POOL[poolRef.current % NEW_ALERTS_POOL.length]
      poolRef.current++
      alertIdRef.current++
      setAlerts(prev => [{ ...pool, id: alertIdRef.current, acknowledged: false, dispatched: false, isNew: true }, ...prev])
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const acknowledge = (id: number) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a))
    showToast("Alert acknowledged ✓")
  }

  const dispatch = (id: number) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, dispatched: true, acknowledged: true } : a))
    showToast("Team dispatched successfully ✓")
  }

  const filtered = alerts.filter(a => {
    if (activeTab === "critical" && a.severity !== "Critical") return false
    if (activeTab === "warning" && a.severity !== "Warning") return false
    if (activeTab === "info" && a.severity !== "Info") return false
    if (activeTab === "resolved" && !a.dispatched) return false
    if (search && !a.title.toLowerCase().includes(search.toLowerCase())) return false
    if (regionFilter !== "all" && !a.region.toLowerCase().includes(regionFilter.toLowerCase())) return false
    if (typeFilter !== "all" && a.type !== typeFilter) return false
    return true
  })

  const counts = {
    total: alerts.length,
    critical: alerts.filter(a => a.severity === "Critical").length,
    warning: alerts.filter(a => a.severity === "Warning").length,
    info: alerts.filter(a => a.severity === "Info").length,
    resolved: alerts.filter(a => a.dispatched).length,
  }

  const severityBar = (s: string) => s === "Critical" ? "#ef4444" : s === "Warning" ? "oklch(0.75 0.15 80)" : "oklch(0.65 0.15 230)"

  return (
    <div className="p-6 space-y-4">

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg shadow-xl text-sm font-medium animate-fade-in-up">
          <CheckCircle className="size-4" /> {toast}
        </div>
      )}

      {/* Summary Bar */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-card ring-1 ring-foreground/10">
        {[
          { label: "Total", val: counts.total, color: "text-foreground" },
          { label: "Critical", val: counts.critical, color: "text-destructive" },
          { label: "Warning", val: counts.warning, color: "text-amber-500" },
          { label: "Info", val: counts.info, color: "text-blue-400" },
          { label: "Resolved", val: counts.resolved, color: "text-primary" },
        ].map(s => (
          <div key={s.label} className="flex items-center gap-2">
            <span className={`text-xl font-bold font-sans ${s.color}`}>{s.val}</span>
            <span className="text-xs text-muted-foreground">{s.label}</span>
            <Separator orientation="vertical" className="h-5 last:hidden" />
          </div>
        ))}
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => showToast("Preparing export...")}>
            <Download className="size-3.5" /> Export
          </Button>
          <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => showToast("Threshold editor opened")}>
            <Filter className="size-3.5" /> Thresholds
          </Button>
        </div>
      </div>

      {/* Tabs + Filters */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-wrap items-center gap-3">
          <TabsList className="h-8">
            <TabsTrigger value="all" className="text-xs h-6 px-3">All ({counts.total})</TabsTrigger>
            <TabsTrigger value="critical" className="text-xs h-6 px-3">
              <span className="text-destructive">Critical ({counts.critical})</span>
            </TabsTrigger>
            <TabsTrigger value="warning" className="text-xs h-6 px-3">Warning ({counts.warning})</TabsTrigger>
            <TabsTrigger value="info" className="text-xs h-6 px-3">Info ({counts.info})</TabsTrigger>
            <TabsTrigger value="resolved" className="text-xs h-6 px-3">Resolved ({counts.resolved})</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 ml-auto">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input className="h-8 w-48 pl-7 text-xs" placeholder="Search alerts..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="Region" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                <SelectItem value="amazon">Amazon</SelectItem>
                <SelectItem value="congo">Congo</SelectItem>
                <SelectItem value="sea">SE Asia</SelectItem>
                <SelectItem value="sahel">Sahel</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Wildfire">Wildfire</SelectItem>
                <SelectItem value="Pollution">Pollution</SelectItem>
                <SelectItem value="Deforestation">Deforestation</SelectItem>
                <SelectItem value="Flooding">Flooding</SelectItem>
              </SelectContent>
            </Select>
            {(search || regionFilter !== "all" || typeFilter !== "all") && (
              <Button size="sm" variant="ghost" className="h-8 text-xs gap-1" onClick={() => { setSearch(""); setRegionFilter("all"); setTypeFilter("all") }}>
                <X className="size-3.5" /> Clear
              </Button>
            )}
          </div>
        </div>

        {/* Alerts List (shared across tabs) */}
        <TabsContent value={activeTab} className="mt-4">
          <div className="space-y-2">
            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Bell className="size-8 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No alerts match your filters</p>
              </div>
            )}
            {filtered.map((alert, i) => (
              <Card
                key={alert.id}
                className={`relative overflow-hidden transition-all ${alert.acknowledged ? "opacity-70" : ""} ${alert.isNew ? "animate-fade-in-up" : ""}`}
              >
                {/* Severity bar */}
                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ background: severityBar(alert.severity) }} />

                <CardContent className="pl-5 pr-4 py-3">
                  <div className="flex items-start gap-3">
                    <div className="size-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: alert.color + "22" }}>
                      <alert.icon className="size-4" style={{ color: alert.color }} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[10px] font-semibold px-2 py-px rounded-full" style={{ background: alert.color + "22", color: alert.color }}>
                          {alert.severity}
                        </span>
                        <Badge variant="outline" className="text-[10px] h-4 px-1.5">{alert.region}</Badge>
                        <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{alert.type}</Badge>
                        {alert.acknowledged && <Badge className="text-[10px] h-4 px-1.5 bg-primary/20 text-primary border-0">Acknowledged</Badge>}
                        {alert.dispatched && <Badge className="text-[10px] h-4 px-1.5 bg-primary/20 text-primary border-0">Dispatched</Badge>}
                      </div>

                      <p className="text-sm font-semibold leading-tight">{alert.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{alert.description}</p>

                      <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1"><Clock className="size-3" />{alert.timestamp}</span>
                        <span className="flex items-center gap-1 font-mono"><MapPin className="size-3" />{alert.coords}</span>
                        <span className="flex items-center gap-1"><Users className="size-3" />Assigned: {alert.team}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!alert.acknowledged && (
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => acknowledge(alert.id)}>Acknowledge</Button>
                      )}

                      {/* Dispatch Dialog */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" className="h-7 text-xs" disabled={alert.dispatched}>
                            {alert.dispatched ? "Dispatched" : "Dispatch"}
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle className="text-sm flex items-center gap-2">
                              <Users className="size-4 text-primary" /> Dispatch Response
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-3 mt-2">
                            <div>
                              <Label className="text-xs mb-1 block">Select Team</Label>
                              <Select defaultValue={alert.team}>
                                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {MOCK_TEAMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-xs mb-1.5 block">Assets</Label>
                              <div className="space-y-1.5">
                                {MOCK_ASSETS.map(asset => (
                                  <div key={asset} className="flex items-center gap-2">
                                    <Checkbox id={asset} checked={selectedAssets.includes(asset)}
                                      onCheckedChange={v => setSelectedAssets(prev => v ? [...prev, asset] : prev.filter(a => a !== asset))} />
                                    <Label htmlFor={asset} className="text-xs cursor-pointer">{asset}</Label>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs mb-1 block">Notes</Label>
                              <Textarea className="text-xs h-20 resize-none" placeholder="Mission briefing notes..." />
                            </div>
                            <Button
                              size="sm"
                              className="w-full bg-primary text-primary-foreground text-xs"
                              onClick={() => dispatch(alert.id)}
                            >
                              Confirm Dispatch
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {/* Details Sheet */}
                      <Sheet>
                        <SheetTrigger asChild>
                          <Button size="sm" variant="ghost" className="h-7 text-xs"><ChevronRight className="size-4" /></Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[380px]">
                          <SheetHeader>
                            <SheetTitle className="text-sm flex items-center gap-2">
                              <alert.icon className="size-4" style={{ color: alert.color }} />
                              Alert Details
                            </SheetTitle>
                          </SheetHeader>
                          <div className="mt-4 space-y-4">
                            <div>
                              <p className="font-semibold text-sm mb-1">{alert.title}</p>
                              <p className="text-xs text-muted-foreground leading-relaxed">{alert.description}</p>
                            </div>
                            <Separator />
                            <div>
                              <p className="text-xs font-semibold mb-2">Timeline</p>
                              <div className="space-y-2">
                                {(alert.timeline ?? []).map((t, i) => (
                                  <div key={i} className="flex items-start gap-2">
                                    <span className="size-4 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                                      <span className="size-1.5 rounded-full bg-primary" />
                                    </span>
                                    <div>
                                      <p className="text-[10px] font-mono text-muted-foreground">{t.time}</p>
                                      <p className="text-xs">{t.event}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <Separator />
                            <div>
                              <p className="text-xs font-semibold mb-1.5">Add Comment</p>
                              <Textarea className="text-xs h-20 resize-none" placeholder="Add a comment..." />
                              <Button size="sm" variant="outline" className="mt-2 text-xs">Add Comment</Button>
                            </div>
                          </div>
                        </SheetContent>
                      </Sheet>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
