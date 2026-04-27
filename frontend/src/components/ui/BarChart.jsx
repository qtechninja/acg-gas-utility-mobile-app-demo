export default function BarChart({ data, label }) {
  const max = Math.max(...data.map(d => d.value), 1);

  return (
    <div>
      {label && <p className="text-sm font-medium text-gray-600 mb-4">{label}</p>}
      <div className="flex items-end gap-1.5 h-36">
        {data.map((d, i) => {
          const pct = Math.max(Math.round((d.value / max) * 100), 4);
          return (
            <div key={i} className="flex flex-col items-center flex-1 gap-1 group">
              <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                {d.value}
              </span>
              <div
                className="w-full bg-primary-500 group-hover:bg-primary-600 rounded-t-sm transition-all duration-700 relative"
                style={{ height: `${pct}%` }}
              >
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  {d.value} m³
                </div>
              </div>
              <span className="text-[10px] text-gray-500 text-center leading-tight">{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
