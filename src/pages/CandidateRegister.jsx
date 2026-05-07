import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, User, Phone, MapPin, Languages, Wrench } from "lucide-react";
import { motion } from "framer-motion";

const DISTRICTS = ["Bengaluru Urban", "Bengaluru Rural", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Kalaburagi", "Shivamogga", "Tumakuru", "Davanagere", "Ballari", "Hassan", "Vijayapura", "Raichur", "Chitradurga", "Bidar", "Haveri", "Gadag", "Dharwad", "Uttara Kannada"];
const TRADES = ["Electrician", "Plumber", "Carpenter", "Welder", "Mason", "Mechanic", "Fitter", "Turner", "Machinist", "Painter", "Driver", "Security Guard", "Housekeeping", "Civil Work", "Electronics", "Computer Operator", "Fashion Technology", "Food Processing", "Other"];

export default function CandidateRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "", phone: "", district: "", preferred_language: "kannada",
    skill_category: "blue_collar", skill_trade: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.phone || !form.district || !form.skill_trade) {
      setError("Please fill all required fields.");
      return;
    }
    setLoading(true);
    setError("");
    const candidate = await base44.entities.Candidate.create({ ...form, status: "interview_pending" });
    navigate(`/interview/${candidate.id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted flex flex-col font-inter">
      <header className="px-6 py-4 flex items-center gap-4 border-b border-border bg-card">
        <Link to="/" className="p-2 rounded-xl hover:bg-muted transition-colors">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">K</span>
          </div>
          <div>
            <div className="font-bold text-foreground">Kaushalya</div>
            <div className="text-xs text-muted-foreground">Candidate Registration</div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-foreground mb-2">Register</h1>
          <p className="text-muted-foreground mb-8">ನೋಂದಣಿ | 登记 | नामांकन</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-2">
                <User className="w-4 h-4" /> Full Name / ಪೂರ್ಣ ಹೆಸರು *
              </label>
              <input value={form.full_name} onChange={e => set("full_name", e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-4 py-3 rounded-xl border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all" />
            </div>

            {/* Phone */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-2">
                <Phone className="w-4 h-4" /> Mobile Number / ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *
              </label>
              <input value={form.phone} onChange={e => set("phone", e.target.value)}
                placeholder="10-digit mobile number" maxLength={10}
                className="w-full px-4 py-3 rounded-xl border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all" />
            </div>

            {/* District */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-2">
                <MapPin className="w-4 h-4" /> District / ಜಿಲ್ಲೆ *
              </label>
              <select value={form.district} onChange={e => set("district", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all">
                <option value="">Select district</option>
                {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Language */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-2">
                <Languages className="w-4 h-4" /> Preferred Language / ಆದ್ಯತೆಯ ಭಾಷೆ
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[["kannada", "ಕನ್ನಡ"], ["hindi", "हिंदी"], ["english", "English"]].map(([v, l]) => (
                  <button type="button" key={v} onClick={() => set("preferred_language", v)}
                    className={`py-3 rounded-xl border text-sm font-medium transition-all ${form.preferred_language === v ? "bg-primary text-primary-foreground border-primary" : "border-input bg-card text-foreground hover:bg-muted"}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Skill Category */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Skill Category / ಕೌಶಲ ವರ್ಗ *</label>
              <div className="grid grid-cols-3 gap-3">
                {[["blue_collar", "Blue Collar"], ["polytechnic", "Polytechnic"], ["semi_skilled", "Semi-Skilled"]].map(([v, l]) => (
                  <button type="button" key={v} onClick={() => set("skill_category", v)}
                    className={`py-3 rounded-xl border text-xs font-medium transition-all ${form.skill_category === v ? "bg-primary text-primary-foreground border-primary" : "border-input bg-card text-foreground hover:bg-muted"}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Trade */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-2">
                <Wrench className="w-4 h-4" /> Trade / ವ್ಯಾಪಾರ *
              </label>
              <select value={form.skill_trade} onChange={e => set("skill_trade", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all">
                <option value="">Select your trade</option>
                {TRADES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {error && <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm">{error}</div>}

            <button type="submit" disabled={loading}
              className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-semibold text-lg hover:bg-primary/90 transition-all disabled:opacity-60 mt-2">
              {loading ? "Registering..." : "Proceed to Interview →"}
            </button>
          </form>
        </motion.div>
      </main>
    </div>
  );
}