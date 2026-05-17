// Dashboard — role-specific KPIs, 3 charts, recent leads & activities
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from "recharts";
import { Users, Home, TrendingUp, AlertCircle, ArrowUpRight, Plus, Trophy, UserCheck, PlayCircle, RotateCcw } from "lucide-react";
import Layout from "@/components/Layout";
import { useAuth, api } from "@/contexts/AuthContext";
import { useTour } from "@/contexts/TourContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getCurrencySymbol, STATUS_COLORS } from "@/lib/constants";

const SOURCE_COLORS = ["#0A2540", "#C27853", "#059669", "#D97706", "#DC2626", "#0891B2"];

function StatCard({ label, value, sub, icon: Icon, color, onClick }: {
  label: string; value: string | number; sub?: string; icon: React.ElementType; color: string; onClick?: () => void;
}) {
  return (
    <Card className={`p-4 sm:p-5 border border-border transition-all duration-200 animate-fade-in hover:shadow-sm hover:border-[hsl(var(--accent))]/30 ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick} data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">{label}</p>
          <p className="text-2xl sm:text-3xl font-semibold font-heading mt-1.5 truncate tracking-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1 hidden sm:block">{sub}</p>}
        </div>
        <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center flex-shrink-0 ml-2 ${color}`}>
          <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white" strokeWidth={1.5} />
        </div>
      </div>
    </Card>
  );
}

function LeadRow({ lead }: { lead: any }) {
  const navigate = useNavigate();
  const statusColors: Record<string, string> = {
    new: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    contacted: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    qualified: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    negotiating: "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    won: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    lost: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  return (
    <div className="flex items-center justify-between py-3 hover:bg-muted/50 px-3 -mx-3 rounded-md cursor-pointer transition-colors"
      onClick={() => navigate(`/leads/${lead.lead_id}`)}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[hsl(18,49%,54%)]/10 flex items-center justify-center text-[hsl(18,49%,54%)] font-bold text-sm">
          {lead.name[0]}
        </div>
        <div>
          <p className="font-semibold text-sm">{lead.name}</p>
          <p className="text-xs text-muted-foreground">{lead.source ? lead.source.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) : ""}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {lead.ai_grade && <span className="text-xs font-black text-[hsl(18,49%,54%)]">{lead.ai_grade}</span>}
        {lead.ai_score != null && !lead.ai_grade && <span className="text-xs font-bold text-[hsl(18,49%,54%)]">{lead.ai_score}</span>}
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusColors[lead.status] || "bg-gray-100 text-gray-700"}`}>
          {lead.status}
        </span>
      </div>
    </div>
  );
}

// Role-specific config
function useDashboardConfig(role: string | undefined, stats: any, sym: string) {
  if (role === "agent") return {
    heading: "My Performance",
    kpis: [
      { label: "My Leads", value: stats?.total_leads ?? 0, sub: `+${stats?.new_leads_this_week ?? 0} this week`, icon: Users, color: "bg-blue-600" },
      { label: "My Wins", value: stats?.my_won_leads ?? 0, sub: `${stats?.conversion_rate ?? 0}% conversion`, icon: Trophy, color: "bg-emerald-600" },
      { label: "Pipeline Value", value: `${sym}${((stats?.pipeline_value ?? 0) / 1000000).toFixed(1)}M`, sub: "Active deals", icon: TrendingUp, color: "bg-[hsl(18,49%,54%)]" },
      { label: "Overdue Tasks", value: stats?.overdue_tasks ?? 0, sub: `${stats?.pending_tasks ?? 0} total pending`, icon: AlertCircle, color: (stats?.overdue_tasks > 0) ? "bg-red-600" : "bg-amber-500" },
    ],
  };
  if (role === "manager") return {
    heading: "Team Overview",
    kpis: [
      { label: "Team Leads", value: stats?.total_leads ?? 0, sub: `+${stats?.new_leads_this_week ?? 0} this week`, icon: Users, color: "bg-blue-600" },
      { label: "Team Won", value: stats?.team_won_leads ?? 0, sub: `${stats?.team_member_count ?? 0} active agents`, icon: UserCheck, color: "bg-emerald-600" },
      { label: "Pipeline Value", value: `${sym}${((stats?.pipeline_value ?? 0) / 1000000).toFixed(1)}M`, sub: "Active deals", icon: TrendingUp, color: "bg-[hsl(18,49%,54%)]" },
      { label: "Overdue Tasks", value: stats?.overdue_tasks ?? 0, sub: `${stats?.pending_tasks ?? 0} pending`, icon: AlertCircle, color: (stats?.overdue_tasks > 0) ? "bg-red-600" : "bg-amber-500" },
    ],
  };
  // admin
  return {
    heading: "Company Overview",
    kpis: [
      { label: "Total Leads", value: stats?.total_leads ?? 0, sub: `+${stats?.new_leads_this_week ?? 0} this week`, icon: Users, color: "bg-blue-600" },
      { label: "Available Properties", value: stats?.available_properties ?? 0, sub: `${stats?.total_properties ?? 0} total`, icon: Home, color: "bg-emerald-600" },
      { label: "Pipeline Value", value: `${sym}${((stats?.pipeline_value ?? 0) / 1000000).toFixed(1)}M`, sub: "Active deals", icon: TrendingUp, color: "bg-[hsl(18,49%,54%)]" },
      { label: "Overdue Tasks", value: stats?.overdue_tasks ?? 0, sub: `${stats?.pending_tasks ?? 0} total pending`, icon: AlertCircle, color: (stats?.overdue_tasks > 0) ? "bg-red-600" : "bg-amber-500" },
    ],
  };
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { startTour, restartTour, hasCompleted } = useTour();
  const sym = getCurrencySymbol();
  const [stats, setStats] = useState<any>(null);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [teamData, setTeamData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const requests: Promise<any>[] = [
      api.get("/api/dashboard/stats"),
      api.get("/api/dashboard/weekly-trend"),
    ];
    if (user?.role === "manager") {
      requests.push(api.get("/api/users/team-stats").catch(() => ({ data: { team: [] } })));
    }
    Promise.all(requests).then(([s, w, t]) => {
      setStats(s.data);
      setWeeklyData(w.data);
      if (t) setTeamData(t.data.team?.slice(0, 5) || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, [user]);

  if (!user) return null;

  const { heading, kpis } = useDashboardConfig(user.role, stats, sym);

  const statusData = useMemo(() => stats ? Object.entries(stats.status_breakdown || {}).map(([k, v]) => ({
    name: k.charAt(0).toUpperCase() + k.slice(1), value: v as number,
  })) : [], [stats?.status_breakdown]);
  const sourceData = useMemo(() => stats ? Object.entries(stats.source_breakdown || {}).map(([k, v]) => ({
    name: k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()), value: v as number,
  })) : [], [stats?.source_breakdown]);

  return (
    <Layout title={`${heading} — ${user.name?.split(" ")[0]}`}>
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />)}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Demo Mode Banner */}
          {!hasCompleted ? (
            <div
              className="relative overflow-hidden rounded-lg bg-[hsl(209,72%,14%)] px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-[hsl(209,72%,14%)]/20"
              data-testid="demo-banner"
            >
              <div className="relative flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <PlayCircle className="w-5 h-5 text-white" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm font-heading">Interactive Product Tour</p>
                  <p className="text-white/50 text-xs">8-step walkthrough — see every feature with real estate context</p>
                </div>
              </div>
              <Button
                onClick={startTour}
                className="relative bg-[hsl(18,49%,54%)] text-white hover:opacity-90 font-semibold text-sm px-5 py-2 h-9 flex-shrink-0 w-full sm:w-auto active:scale-95 transition-all"
                data-testid="start-demo-btn"
              >
                Start Demo
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-end">
              <button
                onClick={restartTour}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent transition-colors"
                data-testid="restart-demo-btn"
              >
                <RotateCcw className="w-3 h-3" /> Replay tour
              </button>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {kpis.map(kpi => (
              <StatCard key={kpi.label} {...kpi}
                onClick={kpi.label.includes("Lead") ? () => navigate("/leads") :
                  kpi.label.includes("Propert") ? () => navigate("/properties") :
                  kpi.label.includes("Pipeline") ? () => navigate("/pipeline") :
                  kpi.label.includes("Task") ? () => navigate("/tasks") : undefined}
              />
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Card className="p-5 border border-border hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold font-heading text-sm tracking-tight">Lead Status</h3>
                <Button variant="ghost" size="sm" onClick={() => navigate("/leads")} className="text-accent text-xs hover:text-accent/80">
                  View All <ArrowUpRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
              <div style={{ width: "100%", height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                      {statusData.map(entry => <Cell key={entry.name} fill={STATUS_COLORS[entry.name.toLowerCase()] ?? "#6B7280"} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5 border border-border hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold font-heading text-sm tracking-tight">Weekly Trend</h3>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">New leads / day</span>
              </div>
              <div style={{ width: "100%", height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="leads" stroke="hsl(18, 49%, 54%)" strokeWidth={2}
                      dot={{ r: 3, fill: "hsl(18, 49%, 54%)" }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5 border border-border hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold font-heading text-sm tracking-tight">Lead Sources</h3>
              </div>
              {sourceData.length > 0 ? (
                <div style={{ width: "100%", height: 220 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={sourceData} cx="50%" cy="45%" outerRadius={70} dataKey="value"
                        label={({ percent }) => `${(((percent as number) || 0) * 100).toFixed(0)}%`}
                        labelLine={true} isAnimationActive={false}>
                        {sourceData.map((_, i) => <Cell key={i} fill={SOURCE_COLORS[i % SOURCE_COLORS.length]} />)}
                      </Pie>
                      <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-44 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
              )}
            </Card>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-5 border border-border hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold font-heading text-sm tracking-tight">Recent Leads</h3>
                <Button size="sm" onClick={() => navigate("/leads/new")}
                  className="bg-accent hover:bg-accent/90 text-white h-8 text-xs active:scale-95 transition-all" data-testid="add-lead-btn">
                  <Plus className="w-3 h-3 mr-1" /> Add Lead
                </Button>
              </div>
              <div className="divide-y divide-border">
                {(stats?.recent_leads || []).map((lead: any) => <LeadRow key={lead.lead_id} lead={lead} />)}
                {!stats?.recent_leads?.length && (
                  <p className="text-sm text-muted-foreground py-4 text-center">No leads yet</p>
                )}
              </div>
            </Card>

            {/* Manager: Team Performance | Others: Recent Activity */}
            {user.role === "manager" && teamData.length > 0 ? (
              <Card className="p-5 border border-border hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold font-heading text-sm tracking-tight">Team Performance</h3>
                  <Button variant="ghost" size="sm" onClick={() => navigate("/settings")} className="text-accent text-xs hover:text-accent/80">
                    Manage <ArrowUpRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
                <div className="space-y-3">
                  {teamData.map((u: any) => (
                    <div key={u.user_id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-xs flex-shrink-0">
                        {u.name?.[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{u.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{u.role}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold text-accent">{u.lead_count ?? 0}</p>
                        <p className="text-xs text-muted-foreground">{u.won_count ?? 0} won</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ) : (
              <Card className="p-5 border border-border hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold font-heading text-sm tracking-tight">Recent Activity</h3>
                  <Button variant="ghost" size="sm" onClick={() => navigate("/activities")} className="text-accent text-xs hover:text-accent/80">
                    View All <ArrowUpRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
                <div className="space-y-3">
                  {(stats?.recent_activities || []).map((act: any) => (
                    <div key={act.activity_id} className="flex gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold
                        ${act.type === "call" ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" :
                          act.type === "email" ? "bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" :
                          act.type === "meeting" ? "bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" :
                          "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"}`}>
                        {act.type?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm line-clamp-1">{act.description}</p>
                        <p className="text-xs text-muted-foreground capitalize">{act.type}</p>
                      </div>
                    </div>
                  ))}
                  {!stats?.recent_activities?.length && (
                    <p className="text-sm text-muted-foreground py-4 text-center">No activities yet</p>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
