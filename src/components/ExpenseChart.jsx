
import { useMemo } from "react";

function ExpenseChart({ transactions = [] }) {
  const { incomeTotal, expenseTotal, savingTotal, grandTotal } = useMemo(() => {
    let income = 0;
    let expense = 0;
    let saving = 0;

    transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income") income += amt;
      else if (tx.type === "expense") expense += amt;
      else if (tx.type === "saving") saving += amt;
    });

    return {
      incomeTotal: income,
      expenseTotal: expense,
      savingTotal: saving,
      grandTotal: income + expense + saving,
    };
  }, [transactions]);

  const segments = [
    {
      label: "Income",
      value: incomeTotal,
      color: "#22c55e", // Green
      textClass: "text-green-400",
      dotClass: "bg-green-500",
    },
    {
      label: "Expenses",
      value: expenseTotal,
      color: "#ef4444", // Red
      textClass: "text-red-400",
      dotClass: "bg-red-500",
    },
    {
      label: "Savings",
      value: savingTotal,
      color: "#facc15", // Yellow
      textClass: "text-yellow-400",
      dotClass: "bg-yellow-400",
    },
  ].filter((item) => item.value > 0);

  // Build dynamic SVG pie slices
  const radius = 85;
  const center = 110;
  let cumulativeAngle = -90; // Start at 12 o'clock

  const polarToCartesian = (cx, cy, r, angleInDegrees) => {
    const rad = (angleInDegrees * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const createSlicePath = (startAngle, endAngle) => {
    const start = polarToCartesian(center, center, radius, endAngle);
    const end = polarToCartesian(center, center, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return [
      `M ${center} ${center}`,
      `L ${start.x} ${start.y}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
      "Z",
    ].join(" ");
  };

  return (
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Expense Analytics</h2>
        {grandTotal > 0 && (
          <span className="text-xs text-slate-400">
            Total Volume: ₹{grandTotal.toLocaleString("en-IN")}
          </span>
        )}
      </div>

      {grandTotal === 0 ? (
        <div className="py-12 text-center text-slate-400 text-sm">
          No data to display yet. Add Income, Expense, or Saving entries to see the breakdown.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center justify-around gap-8 py-2">
          {/* Dynamic SVG Pie Chart */}
          <svg
            width="220"
            height="220"
            viewBox="0 0 220 220"
            className="shrink-0 overflow-visible"
          >
            {segments.length === 1 ? (
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill={segments[0].color}
                stroke="#0f172a"
                strokeWidth="2"
              />
            ) : (
              segments.map((seg) => {
                const sliceAngle = (seg.value / grandTotal) * 360;
                const path = createSlicePath(
                  cumulativeAngle,
                  cumulativeAngle + sliceAngle
                );
                cumulativeAngle += sliceAngle;

                return (
                  <path
                    key={seg.label}
                    d={path}
                    fill={seg.color}
                    stroke="#0f172a"
                    strokeWidth="2"
                    className="transition-all duration-300 hover:opacity-90"
                  />
                );
              })
            )}
          </svg>

          {/* Dynamic Legend with Percentages & Amounts */}
          <div className="w-full sm:w-auto min-w-[210px] space-y-3">
            {segments.map((seg) => {
              const percent = Math.round((seg.value / grandTotal) * 100);
              return (
                <div
                  key={seg.label}
                  className="flex items-center justify-between gap-6 bg-slate-800/70 px-4 py-3 rounded-xl border border-slate-700/50"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-3 h-3 rounded-full ${seg.dotClass}`} />
                    <span className="text-sm font-medium text-slate-200">
                      {seg.label}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className={`text-sm font-bold ${seg.textClass}`}>
                      ₹{seg.value.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-slate-400">{percent}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default ExpenseChart;