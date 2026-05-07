export default function CandidateTable({ candidates = [], loading = false }) {
  if (loading) {
    return (
      <div className="w-full flex items-center justify-center py-8">
        <div className="text-sm text-muted-foreground">Loading candidates...</div>
      </div>
    );
  }

  if (!candidates.length) {
    return (
      <div className="w-full flex items-center justify-center py-8">
        <div className="text-sm text-muted-foreground">No candidates found</div>
      </div>
    );
  }

  return (
    <div className="w-full border border-border rounded-xl overflow-hidden">
      <table className="w-full">
        <thead className="bg-muted border-b border-border">
          <tr>
            <th className="text-left px-4 py-3 text-sm font-semibold">Name</th>
            <th className="text-left px-4 py-3 text-sm font-semibold">Status</th>
            <th className="text-left px-4 py-3 text-sm font-semibold">Fitment</th>
            <th className="text-left px-4 py-3 text-sm font-semibold">District</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate) => (
            <tr key={candidate.id} className="border-b border-border hover:bg-muted/50 transition-colors">
              <td className="px-4 py-3 text-sm">{candidate.full_name}</td>
              <td className="px-4 py-3 text-sm capitalize">{candidate.status}</td>
              <td className="px-4 py-3 text-sm capitalize">{candidate.fitment_category?.replace('_', ' ')}</td>
              <td className="px-4 py-3 text-sm">{candidate.district}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
