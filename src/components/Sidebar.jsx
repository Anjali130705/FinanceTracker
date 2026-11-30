
import { useMemo } from "react";

function Sidebar({
  transactions,
  activeView,
  setActiveView,
  selectedPeriod,
  setSelectedPeriod,
}) {
  const getWeekKey = (dateStr) => {
    const date = new Date(`${dateStr}T00:00:00`);
    const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = temp.getUTCDay() || 7;
    temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((temp - yearStart) / 86400000 + 1) / 7);
    return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  };

  const groupedHistory = useMemo(() => {
    const map = {};

    transactions.forEach((tx) => {
      if (!tx.date) return;

      let key = tx.date;
      let label = new Date(`${tx.date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      if (activeView === "weekly") {
        key = getWeekKey(tx.date);
        label = `Week ${key.split("-W")[1]} (${key.split("-W")[0]})`;
      } else if (activeView === "monthly") {
        key = tx.date.slice(0, 7);
        const [y, m] = key.split("-");
        label = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric",
        });
      }

      if (!map[key]) {
        map[key] = {
          key,
          label,
          expenseTotal: 0,
          incomeTotal: 0,
          savingTotal: 0,
          count: 0,
        };
      }

      const amt = Number(tx.amount) || 0;
      if (tx.type === "expense") {
        map[key].expenseTotal += amt;
      } else if (tx.type === "saving") {
        map[key].savingTotal += amt;
      } else {
        map[key].incomeTotal += amt;
      }
      map[key].count += 1;
    });

    return Object.values(map).sort((a, b) => b.key.localeCompare(a.key));
  }, [transactions, activeView]);

  const tabs = [
    { id: "daily", label: "Per Day" },
    { id: "weekly", label: "Weekly" },
    { id: "monthly", label: "Monthly" },
  ];

  return (
    <aside className="w-full lg:w-72 shrink-0 bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-800 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white">Saved Expenses</h2>
        <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-full">
          {transactions.length} Saved
        </span>
      </div>

      {/* Period Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveView(tab.id);
              setSelectedPeriod(null);
            }}
            className={`py-2 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeView === tab.id
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Auto-Saved Period Entries */}
      <div className="space-y-2 max-h-[450px] overflow-y-auto">
        <button
          onClick={() => setSelectedPeriod(null)}
          className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
            selectedPeriod === null
              ? "bg-indigo-600/20 border-indigo-500 text-indigo-200"
              : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
          }`}
        >
          Show All ({activeView === "daily" ? "Per Day" : activeView === "weekly" ? "Weekly" : "Monthly"})
        </button>

        {groupedHistory.length === 0 ? (
          <p className="text-xs text-slate-500 bg-slate-950 border border-slate-800 rounded-xl p-4 text-center">
            Add a transaction and it will automatically appear here.
          </p>
        ) : (
          groupedHistory.map((item) => {
            const netPlusExplicitSaving =
              item.savingTotal + (item.incomeTotal - item.expenseTotal);
            return (
              <button
                key={item.key}
                onClick={() => setSelectedPeriod(item.key)}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                  selectedPeriod === item.key
                    ? "bg-indigo-600/20 border-indigo-500"
                    : "bg-slate-950 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex justify-between items-center text-sm font-semibold text-white">
                  <span>{item.label}</span>
                  <span className="text-xs text-slate-400">{item.count}</span>
                </div>
                <div className="flex justify-between mt-1.5 text-xs">
                  <span className="text-red-400">
                    Exp: ₹{item.expenseTotal.toLocaleString("en-IN")}
                  </span>
                  <span className="text-yellow-400">
                    Sav: ₹{Math.max(0, netPlusExplicitSaving).toLocaleString("en-IN")}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}

export default Sidebar;