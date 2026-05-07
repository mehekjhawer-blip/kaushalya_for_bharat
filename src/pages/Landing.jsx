import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Video, ShieldCheck, BarChart3, Globe, ArrowRight, CheckCircle } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[hsl(220,60%,20%)] via-[hsl(220,60%,28%)] to-[hsl(220,60%,18%)] font-inter text-white">
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-saffron flex items-center justify-center">
            <span className="text-white font-bold text-lg">K</span>
          </div>
          <div>
            <div className="font-bold text-xl tracking-wide">Kaushalya</div>
            <div className="text-xs text-white/50">ಕೌಶಲ್ಯ | EDCS Karnataka</div>
          </div>
        </div>
        <div className="flex gap-3">
          <Link to="/register" className="px-5 py-2.5 rounded-xl border border-white/20 text-sm font-medium hover:bg-white/10 transition-all">
            Candidate Login
          </Link>
          <Link to="/admin" className="px-5 py-2.5 rounded-xl bg-saffron text-white text-sm font-semibold hover:bg-saffron/90 transition-all">
            Admin Dashboard
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-28 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm mb-8">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            AI-Powered Workforce Assessment — Karnataka
          </div>
          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 tracking-tight">
            ಕೌಶಲ್ಯ<br />
            <span className="text-saffron">Kaushalya</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/70 max-w-3xl mx-auto mb-10 leading-relaxed">
            AI-led video interviews for Karnataka's blue-collar and polytechnic workforce. Multilingual. Mobile-first. Scalable.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-saffron text-white font-semibold text-lg hover:bg-saffron/90 transition-all shadow-lg shadow-saffron/30">
              Start Your Interview <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/admin" className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border border-white/25 font-semibold text-lg hover:bg-white/10 transition-all">
              <BarChart3 className="w-5 h-5" /> Admin Dashboard
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Video, title: "AI Video Interview", desc: "Structured questions via voice & video with real-time AI assessment", color: "bg-blue-500/20" },
            { icon: Globe, title: "Multilingual", desc: "Kannada (with dialects), Hindi & English supported natively", color: "bg-saffron/20" },
            { icon: ShieldCheck, title: "Integrity Detection", desc: "Flags duplicates, impersonation & suspicious patterns automatically", color: "bg-green-500/20" },
            { icon: BarChart3, title: "Smart Fitment", desc: "Classifies candidates into actionable workforce categories", color: "bg-purple-500/20" },
          ].map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }}
              className="p-6 rounded-2xl bg-white/8 border border-white/10 hover:bg-white/12 transition-all">
              <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mb-4`}>
                <f.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Duplicate & Integrity Detection */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-red-900/30 to-orange-900/20 border border-red-500/20 p-10">
          <div className="flex flex-col md:flex-row items-start gap-10">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-medium mb-4">
                <ShieldCheck className="w-3.5 h-3.5" /> Integrity Engine
              </div>
              <h2 className="text-3xl font-bold mb-3">Duplicate &amp; Integrity Detection</h2>
              <p className="text-white/60 text-sm leading-relaxed mb-6">
                Kaushalya's integrity layer runs automatically on every submission — ensuring only genuine, high-quality candidates are surfaced for government action.
              </p>
              <Link to="/admin" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-200 text-sm font-medium hover:bg-red-500/30 transition-all">
                View Integrity Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex-1 space-y-4">
              {[
                {
                  emoji: "🔁",
                  title: "Duplicate Candidates & Repeated Attempts",
                  desc: "Phone number and name cross-matching flags candidates who register or attempt interviews multiple times.",
                  badge: "Auto-detected"
                },
                {
                  emoji: "🕵️",
                  title: "Impersonation & Suspicious Patterns",
                  desc: "AI monitors for inconsistent identity signals, unusual answer patterns, and behavioural anomalies across sessions.",
                  badge: "AI-monitored"
                },
                {
                  emoji: "⚠️",
                  title: "Inconsistent or Low-Confidence Submissions",
                  desc: "Responses are scored for coherence, relevance, and confidence — low-quality or contradictory submissions are automatically flagged for admin review.",
                  badge: "Scored & flagged"
                }
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-5 rounded-2xl bg-white/6 border border-white/10 hover:bg-white/10 transition-all">
                  <span className="text-2xl mt-0.5">{item.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold text-sm text-white">{item.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-xs border border-red-500/30">{item.badge}</span>
                    </div>
                    <p className="text-white/55 text-xs leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Fitment Categories */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="rounded-3xl bg-white/6 border border-white/10 p-10">
          <h2 className="text-2xl font-bold mb-8 text-center">Fitment Classification</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "Job Ready", color: "bg-green-500", emoji: "✅" },
              { label: "Requires Training", color: "bg-blue-500", emoji: "📚" },
              { label: "Needs Verification", color: "bg-yellow-500", emoji: "🔍" },
              { label: "Low Confidence", color: "bg-orange-500", emoji: "⚠️" },
              { label: "Suspected Fraud", color: "bg-red-500", emoji: "🚩" },
            ].map((c, i) => (
              <div key={i} className="text-center p-4 rounded-2xl bg-white/8 border border-white/10">
                <div className="text-3xl mb-2">{c.emoji}</div>
                <div className={`inline-block w-2 h-2 rounded-full ${c.color} mb-2`} />
                <div className="text-sm font-medium">{c.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-white/40 text-sm">
        © 2026 Directorate of Electronic Delivery of Citizen Services (EDCS), Karnataka Government
      </footer>
    </div>
  );
}