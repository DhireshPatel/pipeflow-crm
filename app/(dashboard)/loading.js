// Next.js automatically shows this during route transitions inside the
// (dashboard) group, giving instant feedback instead of a blank screen.
export default function DashboardLoading() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="skeleton" style={{ height: 32, width: 220, borderRadius: 8 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton" style={{ height: 76, borderRadius: 14 }} />
        ))}
      </div>
      <div className="skeleton" style={{ height: 300, borderRadius: 14 }} />
    </div>
  );
}
