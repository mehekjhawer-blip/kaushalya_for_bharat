import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Users, AlertTriangle, CheckCircle, BarChart3, Filter, Eye, ShieldAlert, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import StatsCard from "../Components/StatsCard";
import CandidateTable from "../Components/CandidateTable";
import FlagsPanel from "../Components/FlagsPanel";

export default function AdminDashboard() {
  const [candidates, setCandidates] = useState([]);
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("candidates");
  const [filters, setFilters] = useState({ district: "", skill_category: "", fitment_category: "", language: "" });

  const load = async () => {
    setLoading(true);
    const [c, f] = await Promise.all([
      base44.entities.Candidate.list("-created_date", 200),
      base44.entities.IntegrityFlag.list("-created_date", 100)
    ]);
    setCandidates(c);
    setFlags(f);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = candidates.filter(c => {
    if (filters.district && c.district !== filters.district) return false;
    if (filters.skill_category && c.skill_category !== filters.skill_category) return false;
    if (filters.fitment_category && c.fitment_category !== filters.fitment_category) return false;
    if (filters.language && c.preferred_language !== filters.language) return false;
    return true;
  });

  const stats = {
    total: candidates.length,
    assessed: candidates.filter(c => c.status === "assessed").length,
    job_ready: candidates.filter(c => c.fitment_category === "job_ready").length,
    flagged: flags.filter(f => f.status === "open").length,
    duplicates: candidates.filter(c => c.duplicate_flag).length,
  };

  const districts = [...new Set(candidates.map(c => c.district).filter(Boolean))];

  return (
    <div className="min-h-screen bg-background font-inter">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">K</span>
              </div>
              <div>
                <div className="font-bold text-foreground text-sm">Kaushalya Admin</div>
                <div className="text-xs text-muted-foreground">Workforce Assessment Portal</div>
              </div>
            </Link>
          </div>
          <button onClick={load} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border hover:bg-muted transition-all text-sm">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <StatsCard label="Total Candidates" value={stats.total} icon={Users} color="text-primary" />
          <StatsCard label="Assessed" value={stats.assessed} icon={CheckCircle} color="text-green-600" />
          <StatsCard label="Job Ready" value={stats.job_ready} icon={BarChart3} color="text-blue-600" />
          <StatsCard label="Open Flags" value={stats.flagged} icon={AlertTriangle} color="text-orange-500" />
          <StatsCard label="Duplicates" value={stats.duplicates} icon={ShieldAlert} color="text-red-500" />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-muted mb-6 w-fit">
          {[["candidates", "Candidates", Users], ["flags", "Integrity Flags", ShieldAlert]].map(([id, label, Icon]) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className="w-4 h-4" /> {label}
              {id === "flags" && stats.flagged > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{stats.flagged}</span>
              )}
            </button>
          ))}
        </div>

        {activeTab === "candidates" && (
          <>
            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-5 p-4 bg-card border border-border rounded-2xl">
              <Filter className="w-4 h-4 text-muted-foreground mt-2.5" />
              <select value={filters.district} onChange={e => setFilters(p => ({ ...p, district: e.target.value }))}
                className="px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">All Districts</option>
                {districts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={filters.skill_category} onChange={e => setFilters(p => ({ ...p, skill_category: e.target.value }))}
                className="px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">All Skills</option>
                <option value="blue_collar">Blue Collar</option>
                <option value="polytechnic">Polytechnic</option>
                <option value="semi_skilled">Semi-Skilled</option>
              </select>
              <select value={filters.fitment_category} onChange={e => setFilters(p => ({ ...p, fitment_category: e.target.value }))}
                className="px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">All Fitment</option>
                <option value="job_ready">Job Ready</option>
                <option value="requires_training">Requires Training</option>
                <option value="requires_verification">Requires Verification</option>
                <option value="low_confidence">Low Confidence</option>
                <option value="suspected_fraud">Suspected Fraud</option>
              </select>
              <select value={filters.language} onChange={e => setFilters(p => ({ ...p, language: e.target.value }))}
                className="px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">All Languages</option>
                <option value="kannada">ಕನ್ನಡ</option>
                <option value="hindi">हिंदी</option>
                <option value="english">English</option>
              </select>
              <span className="ml-auto text-sm text-muted-foreground self-center">{filtered.length} candidates</span>
            </div>

            <CandidateTable candidates={filtered} loading={loading} />
          </>
        )}

        {activeTab === "flags" && (
          <FlagsPanel flags={flags} onRefresh={load} />
        )}
      </main>
    </div>
  );
}