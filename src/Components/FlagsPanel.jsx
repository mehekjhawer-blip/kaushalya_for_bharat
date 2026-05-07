import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { AlertTriangle, ShieldAlert, CheckCircle, Eye } from "lucide-react";

const severityColors = { high: "bg-red-100 text-red-700 border-red-200", medium: "bg-orange-100 text-orange-700 border-orange-200", low: "bg-yellow-100 text-yellow-700 border-yellow-200" };
const statusColors = { open: "bg-red-50 text-red-600", under_review: "bg-blue-50 text-blue-600", resolved: "bg-green-50 text-green-600", dismissed: "bg-gray-50 text-gray-500" };
const flagTypeLabels = {
  duplicate_phone: "Duplicate Phone",
  duplicate_name: "Duplicate Name",
  impersonation_suspected: "Impersonation Suspected",
  low_quality_responses: "Low Quality Responses",
  inconsistent_answers: "Inconsistent Answers",
  repeated_attempt: "Repeated Attempt",
  suspicious_pattern: "Suspicious Pattern"
};

export default function FlagsPanel({ flags, onRefresh }) {
  const [updating, setUpdating] = useState(null);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    await base44.entities.IntegrityFlag.update(id, { status });
    onRefresh();
    setUpdating(null);
  };

  if (!flags.length) return (
    <div className="text-center py-16 text-muted-foreground">No integrity flags found</div>
  );

  return (
    <div className="space-y-4">
      {flags.map(f => (
        <div key={f.id} className={`bg-card border rounded-2xl p-5 ${f.severity === "high" ? "border-red-200" : f.severity === "medium" ? "border-orange-200" : "border-yellow-200"}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-xl ${severityColors[f.severity]}`}>
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-foreground text-sm">{flagTypeLabels[f.flag_type] || f.flag_type}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${severityColors[f.severity]}`}>
                    {f.severity} severity
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[f.status]}`}>
                    {f.status}
                  </span>
                </div>
                <div className="text-sm font-medium text-foreground mb-0.5">{f.candidate_name}</div>
                <p className="text-sm text-muted-foreground">{f.details}</p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link to={`/candidate/${f.candidate_id}`} className="p-2 rounded-lg border border-border hover:bg-muted transition-all">
                <Eye className="w-4 h-4 text-muted-foreground" />
              </Link>
              {f.status === "open" && (
                <button onClick={() => updateStatus(f.id, "under_review")} disabled={updating === f.id}
                  className="px-3 py-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 text-xs font-medium hover:bg-blue-100 transition-all disabled:opacity-50">
                  Review
                </button>
              )}
              {(f.status === "open" || f.status === "under_review") && (
                <button onClick={() => updateStatus(f.id, "resolved")} disabled={updating === f.id}
                  className="px-3 py-2 rounded-lg bg-green-50 text-green-600 border border-green-200 text-xs font-medium hover:bg-green-100 transition-all disabled:opacity-50">
                  Resolve
                </button>
              )}
              {f.status === "open" && (
                <button onClick={() => updateStatus(f.id, "dismissed")} disabled={updating === f.id}
                  className="px-3 py-2 rounded-lg bg-gray-50 text-gray-500 border border-gray-200 text-xs font-medium hover:bg-gray-100 transition-all disabled:opacity-50">
                  Dismiss
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}