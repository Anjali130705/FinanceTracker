
import { useState, useEffect, useMemo } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ExpenseChart from "./components/ExpenseChart";

function App() {
  const today = new Date().toISOString().split("T")[0];

  const [activeTab, setActiveTab] = useState("dashboard");

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("fintrack_transactions");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [savingsGoal, setSavingsGoal] = useState(() => {
    const saved = localStorage.getItem("fintrack_goal");
    return saved ? Number(saved) : 0;
  });

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    const saved = localStorage.getItem("fintrack_budget");
    return saved ? Number(saved) : 0;
  });

  const [recurringBills, setRecurringBills] = useState(() => {
    try {
      const saved = localStorage.getItem("fintrack_recurring");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [splitEntries, setSplitEntries] = useState(() => {
    try {
      const saved = localStorage.getItem("fintrack_splits");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeView, setActiveView] = useState("daily");
  const [selectedPeriod, setSelectedPeriod] = useState(null);

  const titlePresets = [
    { label: "Lunch / Dinner", category: "Food" },
    { label: "Groceries", category: "Food" },
    { label: "PG / Rent", category: "Housing" },
    { label: "Metro / Auto", category: "Travel" },
    { label: "Electricity / Wi-Fi", category: "Utilities" },
    { label: "College Fees / Books", category: "College" },
    { label: "Shopping", category: "Shopping" },
    { label: "Salary / Allowance", category: "Salary" },
    { label: "Monthly Savings", category: "Savings" },
    { label: "Other", category: "Other" },
  ];
  const [selectedTitleOption, setSelectedTitleOption] = useState("Lunch / Dinner");
  const [customTitle, setCustomTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [date, setDate] = useState(today);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");

  const [billTitle, setBillTitle] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [billCategory] = useState("Housing");

  const [splitTitle, setSplitTitle] = useState("");
  const [splitTotal, setSplitTotal] = useState("");
  const [splitFriend, setSplitFriend] = useState("");
  const [splitPeopleCount, setSplitPeopleCount] = useState(2);

  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    localStorage.setItem("fintrack_transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("fintrack_goal", String(savingsGoal));
  }, [savingsGoal]);

  useEffect(() => {
    localStorage.setItem("fintrack_budget", String(monthlyBudget));
  }, [monthlyBudget]);

  useEffect(() => {
    localStorage.setItem("fintrack_recurring", JSON.stringify(recurringBills));
  }, [recurringBills]);

  useEffect(() => {
    localStorage.setItem("fintrack_splits", JSON.stringify(splitEntries));
  }, [splitEntries]);

  const getWeekKey = (dateStr) => {
    const d = new Date(`${dateStr}T00:00:00`);
    const temp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = temp.getUTCDay() || 7;
    temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((temp - yearStart) / 86400000 + 1) / 7);
    return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  };

  const periodTransactions = useMemo(() => {
    if (!selectedPeriod) return transactions;

    return transactions.filter((tx) => {
      if (!tx.date) return false;
      if (activeView === "daily") return tx.date === selectedPeriod;
      if (activeView === "weekly") return getWeekKey(tx.date) === selectedPeriod;
      if (activeView === "monthly") return tx.date.slice(0, 7) === selectedPeriod;
      return true;
    });
  }, [transactions, activeView, selectedPeriod]);

  const visibleTransactions = useMemo(() => {
    return periodTransactions.filter((tx) => {
      const matchesType = filterType === "all" || tx.type === filterType;
      const matchesSearch =
        !searchQuery.trim() ||
        (tx.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.category || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.paymentMode || "").toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [periodTransactions, filterType, searchQuery]);

  const { totalIncome, totalExpense, totalSavings } = useMemo(() => {
    let income = 0;
    let expense = 0;
    let explicitSaving = 0;

    periodTransactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income") income += amt;
      else if (tx.type === "expense") expense += amt;
      else if (tx.type === "saving") explicitSaving += amt;
    });

    return {
      totalIncome: income,
      totalExpense: expense,
      totalSavings: explicitSaving + (income - expense),
    };
  }, [periodTransactions]);

  const overallSaved = useMemo(() => {
    return transactions.reduce((sum, tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income" || tx.type === "saving") return sum + amt;
      if (tx.type === "expense") return sum - amt;
      return sum;
    }, 0);
  }, [transactions]);

  const goalPercent =
    savingsGoal > 0
      ? Math.min(100, Math.max(0, Math.round((overallSaved / savingsGoal) * 100)))
      : 0;

  const currentMonthKey = today.slice(0, 7);
  const currentMonthExpense = useMemo(() => {
    return transactions
      .filter((tx) => tx.type === "expense" && (tx.date || "").startsWith(currentMonthKey))
      .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  }, [transactions, currentMonthKey]);

  const budgetPercent =
    monthlyBudget > 0 ? Math.round((currentMonthExpense / monthlyBudget) * 100) : 0;

  const { categoryBreakdown, paymentBreakdown, topCategory } = useMemo(() => {
    const catMap = {};
    const payMap = { UPI: 0, Cash: 0, Card: 0 };

    periodTransactions
      .filter((tx) => tx.type === "expense")
      .forEach((tx) => {
        const amt = Number(tx.amount) || 0;
        const cat = tx.category || "Other";
        const mode = tx.paymentMode || "UPI";
        catMap[cat] = (catMap[cat] || 0) + amt;
        payMap[mode] = (payMap[mode] || 0) + amt;
      });

    const sortedCats = Object.entries(catMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      categoryBreakdown: sortedCats,
      paymentBreakdown: payMap,
      topCategory: sortedCats[0] || null,
    };
  }, [periodTransactions]);

  // Monthly Expense Bar Chart Data (for Report Section)
  const { monthlyExpenseChartData, highestSpendMonth, maxMonthlySpend } = useMemo(() => {
    const monthMap = {};

    transactions
      .filter((tx) => tx.type === "expense" && tx.date)
      .forEach((tx) => {
        const monthKey = tx.date.slice(0, 7); // YYYY-MM
        monthMap[monthKey] = (monthMap[monthKey] || 0) + (Number(tx.amount) || 0);
      });

    const items = Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, total]) => {
        const [y, m] = key.split("-");
        const label = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", {
          month: "short",
          year: "numeric",
        });
        return { key, label, total };
      });

    let highest = null;
    let maxVal = 0;
    items.forEach((item) => {
      if (item.total > maxVal) {
        maxVal = item.total;
        highest = item;
      }
    });

    return {
      monthlyExpenseChartData: items,
      highestSpendMonth: highest,
      maxMonthlySpend: maxVal,
    };
  }, [transactions]);

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const matchedPreset = titlePresets.find((p) => p.label === selectedTitleOption);
    const finalTitle =
      selectedTitleOption === "Other" ? customTitle.trim() : selectedTitleOption;

    if (!finalTitle || !amount || Number(amount) <= 0) return;

    const newTx = {
      id: Date.now(),
      title: finalTitle,
      amount: Number(amount),
      type,
      category: matchedPreset ? matchedPreset.category : "Other",
      paymentMode,
      date: date || today,
    };

    setTransactions((prev) => [newTx, ...prev]);
    setCustomTitle("");
    setAmount("");
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  const handleAddRecurring = (e) => {
    e.preventDefault();
    if (!billTitle.trim() || !billAmount || Number(billAmount) <= 0) return;
    setRecurringBills((prev) => [
      ...prev,
      {
        id: Date.now(),
        title: billTitle.trim(),
        amount: Number(billAmount),
        category: billCategory,
      },
    ]);
    setBillTitle("");
    setBillAmount("");
  };

  const logRecurringNow = (bill) => {
    const newTx = {
      id: Date.now(),
      title: bill.title,
      amount: bill.amount,
      type: "expense",
      category: bill.category,
      paymentMode: "UPI",
      date: today,
    };
    setTransactions((prev) => [newTx, ...prev]);
    setActiveTab("dashboard");
  };

  const handleAddSplit = (e) => {
    e.preventDefault();
    if (!splitTitle.trim() || !splitTotal || !splitFriend.trim()) return;
    const totalNum = Number(splitTotal);
    const people = Math.max(2, Number(splitPeopleCount));
    const perPerson = Math.round(totalNum / people);

    setSplitEntries((prev) => [
      {
        id: Date.now(),
        title: splitTitle.trim(),
        friend: splitFriend.trim(),
        total: totalNum,
        owed: perPerson,
        date: today,
        settled: false,
      },
      ...prev,
    ]);
    setSplitTitle("");
    setSplitTotal("");
    setSplitFriend("");
  };

  const toggleSplitSettled = (id) => {
    setSplitEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, settled: !item.settled } : item))
    );
  };

  const exportStyledExcel = () => {
    if (periodTransactions.length === 0) {
      setStatusMsg("No transactions in the current view to export.");
      return;
    }

    const filterLabel = selectedPeriod ? `Period: ${selectedPeriod}` : "All Time";

    const rowsHtml = periodTransactions
      .map((tx, idx) => {
        const bg = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
        const typeColor =
          tx.type === "income"
            ? "#15803d"
            : tx.type === "saving"
            ? "#b45309"
            : "#b91c1c";
        const typeLabel = tx.type.charAt(0).toUpperCase() + tx.type.slice(1);

        return `
          <tr style="background-color: ${bg};">
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: center;">${idx + 1}</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: center;">${tx.date || ""}</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px; font-weight: 600; color: #0f172a;">${(tx.title || "").replace(/</g, "<")}</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: center;">${tx.category || "General"}</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: center;">${tx.paymentMode || "UPI"}</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: center; font-weight: 700; color: ${typeColor};">${typeLabel}</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px 12px; text-align: right; font-weight: 700; color: ${typeColor};">₹${Number(tx.amount).toLocaleString("en-IN")}</td>
          </tr>
        `;
      })
      .join("");

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>FinTrack Statement</x:Name>
                <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
      </head>
      <body style="font-family: Calibri, Arial, sans-serif;">
        <table style="border-collapse: collapse; width: 100%;">
          <tr>
            <td colspan="7" style="background-color: #1e1b4b; color: #ffffff; font-size: 18px; font-weight: bold; padding: 14px 16px;">
              FinTrack Pro — Personal Finance Statement
            </td>
          </tr>
          <tr>
            <td colspan="7" style="background-color: #312e81; color: #e0e7ff; font-size: 12px; padding: 8px 16px;">
              Filter: ${filterLabel}  |  Generated on: ${today}  |  Total Records: ${periodTransactions.length}
            </td>
          </tr>
          <tr><td colspan="7" style="height: 12px;"></td></tr>

          <tr>
            <td colspan="2" style="background-color: #dcfce7; border: 1px solid #86efac; padding: 10px; font-weight: bold; color: #166534;">
              Total Income: ₹${totalIncome.toLocaleString("en-IN")}
            </td>
            <td colspan="2" style="background-color: #fee2e2; border: 1px solid #fca5a5; padding: 10px; font-weight: bold; color: #991b1b;">
              Total Expenses: ₹${totalExpense.toLocaleString("en-IN")}
            </td>
            <td colspan="3" style="background-color: #fef9c3; border: 1px solid #fde047; padding: 10px; font-weight: bold; color: #854d0e;">
              Total Savings: ₹${totalSavings.toLocaleString("en-IN")}
            </td>
          </tr>
          <tr><td colspan="7" style="height: 14px;"></td></tr>

          <tr style="background-color: #4f46e5; color: #ffffff; font-weight: bold; text-align: center;">
            <th style="border: 1px solid #4338ca; padding: 10px; width: 55px;">S.No</th>
            <th style="border: 1px solid #4338ca; padding: 10px; width: 110px;">Date</th>
            <th style="border: 1px solid #4338ca; padding: 10px; width: 220px;">Title</th>
            <th style="border: 1px solid #4338ca; padding: 10px; width: 130px;">Category</th>
            <th style="border: 1px solid #4338ca; padding: 10px; width: 110px;">Mode</th>
            <th style="border: 1px solid #4338ca; padding: 10px; width: 110px;">Type</th>
            <th style="border: 1px solid #4338ca; padding: 10px; width: 130px;">Amount (INR)</th>
          </tr>

          ${rowsHtml}

          <tr style="background-color: #e2e8f0; font-weight: bold;">
            <td colspan="6" style="border: 1px solid #94a3b8; padding: 10px 12px; text-align: right; color: #0f172a;">
              Net Savings Balance
            </td>
            <td style="border: 1px solid #94a3b8; padding: 10px 12px; text-align: right; color: #854d0e;">
              ₹${totalSavings.toLocaleString("en-IN")}
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([excelHtml], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `FinTrack_Statement_${selectedPeriod || "All"}_${today}.xls`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMsg("Formatted Excel statement downloaded.");
  };

  const getAmountColorClass = (txType) => {
    if (txType === "income") return "text-green-400";
    if (txType === "saving") return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex flex-col lg:flex-row flex-1">
        <Sidebar
          transactions={transactions}
          activeView={activeView}
          setActiveView={setActiveView}
          selectedPeriod={selectedPeriod}
          setSelectedPeriod={setSelectedPeriod}
        />

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold">FinTrack Pro</h1>
              <p className="text-slate-400 mt-1">
                Manage your income, expenses and savings easily.
              </p>
            </div>
            {selectedPeriod && (
              <span className="self-start sm:self-auto text-xs bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 px-3 py-1.5 rounded-full">
                Active Filter: {selectedPeriod}
              </span>
            )}
          </div>

          {activeTab === "dashboard" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-lg">
                  <p className="text-sm text-slate-400">Total Income</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">
                    ₹{totalIncome.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-lg">
                  <p className="text-sm text-slate-400">Total Expenses</p>
                  <p className="text-2xl font-bold text-red-400 mt-1">
                    ₹{totalExpense.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="bg-slate-900 rounded-2xl p-5 border border-yellow-500/30 shadow-lg">
                  <p className="text-sm text-slate-400">Total Savings</p>
                  <p className="text-2xl font-bold text-yellow-400 mt-1">
                    ₹{totalSavings.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <h2 className="text-2xl font-semibold">Recent Transactions</h2>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Search title, category, UPI..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                        <select
                          value={filterType}
                          onChange={(e) => setFilterType(e.target.value)}
                          className="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                        >
                          <option value="all">All Types</option>
                          <option value="expense">Expense</option>
                          <option value="income">Income</option>
                          <option value="saving">Saving</option>
                        </select>
                      </div>
                    </div>

                    {visibleTransactions.length === 0 ? (
                      <p className="text-slate-400 text-sm py-6 text-center">
                        No matching transactions found.
                      </p>
                    ) : (
                      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                        {visibleTransactions.map((tx) => (
                          <div
                            key={tx.id}
                            className="flex items-center justify-between bg-slate-800/80 px-4 py-3.5 rounded-xl border border-slate-700/50"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-white">{tx.title}</p>
                                {tx.category && (
                                  <span className="text-[11px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded">
                                    {tx.category}
                                  </span>
                                )}
                                {tx.paymentMode && (
                                  <span className="text-[11px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">
                                    {tx.paymentMode}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-400 mt-1">
                                {tx.type} • {tx.date}
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className={`font-bold ${getAmountColorClass(tx.type)}`}>
                                ₹{Number(tx.amount).toLocaleString("en-IN")}
                              </span>
                              <button
                                onClick={() => deleteTransaction(tx.id)}
                                className="bg-red-500/15 hover:bg-red-600 text-red-400 hover:text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-red-500/30 transition cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <ExpenseChart transactions={periodTransactions} />
                </div>

                <div className="space-y-6">
                  <form
                    onSubmit={handleAddTransaction}
                    className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg space-y-4"
                  >
                    <h2 className="text-2xl font-semibold">Add Transaction</h2>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Title
                      </label>
                      <select
                        value={selectedTitleOption}
                        onChange={(e) => {
                          setSelectedTitleOption(e.target.value);
                          if (e.target.value !== "Other") {
                            setCustomTitle("");
                          }
                        }}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                      >
                        {titlePresets.map((item) => (
                          <option key={item.label} value={item.label}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedTitleOption === "Other" && (
                      <input
                        type="text"
                        placeholder="Enter custom title"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        className="w-full bg-slate-800 border border-indigo-500/60 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                        required
                      />
                    )}

                    <input
                      type="number"
                      placeholder="Amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                      required
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-sm text-white"
                      >
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                        <option value="saving">Saving</option>
                      </select>

                      <select
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-sm text-white"
                      >
                        <option value="UPI">UPI</option>
                        <option value="Cash">Cash</option>
                        <option value="Card">Card</option>
                      </select>
                    </div>

                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white"
                      required
                    />

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition cursor-pointer"
                    >
                      Add Transaction
                    </button>
                  </form>

                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg">
                    <div className="flex justify-between items-center gap-2 mb-4">
                      <h2 className="text-xl font-semibold">Savings Goal</h2>
                      <input
                        type="number"
                        min="0"
                        placeholder="Target ₹"
                        value={savingsGoal || ""}
                        onChange={(e) => setSavingsGoal(Math.max(0, Number(e.target.value)))}
                        className="w-28 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white"
                      />
                    </div>
                    <div className="bg-slate-800 rounded-full h-3.5 overflow-hidden">
                      <div
                        className="bg-yellow-400 h-full rounded-full transition-all duration-300"
                        style={{ width: `${goalPercent}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between mt-3 text-sm">
                      <span className="text-yellow-400 font-semibold">
                        ₹{Math.max(0, overallSaved).toLocaleString("en-IN")} Saved
                      </span>
                      <span className="text-slate-400">{goalPercent}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "budgets" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-semibold">Monthly Spending Limit</h2>
                  <input
                    type="number"
                    min="0"
                    placeholder="Set Limit ₹"
                    value={monthlyBudget || ""}
                    onChange={(e) => setMonthlyBudget(Math.max(0, Number(e.target.value)))}
                    className="w-32 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>

                <p className="text-sm text-slate-400">
                  This Month ({currentMonthKey}) Spent:{" "}
                  <span className="text-white font-semibold">
                    ₹{currentMonthExpense.toLocaleString("en-IN")}
                  </span>{" "}
                  {monthlyBudget > 0 && `of ₹${monthlyBudget.toLocaleString("en-IN")}`}
                </p>

                <div className="bg-slate-800 rounded-full h-4 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      budgetPercent >= 100
                        ? "bg-red-500"
                        : budgetPercent >= 80
                        ? "bg-amber-400"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.min(100, budgetPercent)}%` }}
                  ></div>
                </div>

                {monthlyBudget > 0 && budgetPercent >= 100 && (
                  <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs p-3 rounded-xl">
                    Alert: You have exceeded your monthly spending budget by ₹
                    {(currentMonthExpense - monthlyBudget).toLocaleString("en-IN")}!
                  </div>
                )}

                {monthlyBudget > 0 && budgetPercent >= 80 && budgetPercent < 100 && (
                  <div className="bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs p-3 rounded-xl">
                    Warning: You have used {budgetPercent}% of your monthly budget.
                  </div>
                )}
              </div>

              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg space-y-4">
                <h2 className="text-2xl font-semibold">Recurring Bills & Subscriptions</h2>

                <form onSubmit={handleAddRecurring} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Bill (e.g., PG Rent, Wi-Fi)"
                    value={billTitle}
                    onChange={(e) => setBillTitle(e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Amount ₹"
                    value={billAmount}
                    onChange={(e) => setBillAmount(e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 rounded-xl cursor-pointer"
                  >
                    + Save Bill
                  </button>
                </form>

                {recurringBills.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    Save fixed monthly bills here for one-click logging.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {recurringBills.map((bill) => (
                      <div
                        key={bill.id}
                        className="flex items-center justify-between bg-slate-800/80 px-4 py-3 rounded-xl border border-slate-700/50"
                      >
                        <div>
                          <p className="text-sm font-semibold">{bill.title}</p>
                          <p className="text-xs text-slate-400">
                            ₹{bill.amount.toLocaleString("en-IN")} / month
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => logRecurringNow(bill)}
                            className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-emerald-500/30 cursor-pointer"
                          >
                            Log Today
                          </button>
                          <button
                            onClick={() =>
                              setRecurringBills((prev) => prev.filter((b) => b.id !== bill.id))
                            }
                            className="text-xs text-red-400 hover:text-red-300 px-2 py-1 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "insights" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg space-y-5">
                <h2 className="text-2xl font-semibold">Smart Financial Insights</h2>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 text-sm">
                  <p className="text-slate-300">
                    • Top Expense Category:{" "}
                    <span className="text-indigo-400 font-semibold">
                      {topCategory
                        ? `${topCategory.name} (₹${topCategory.value.toLocaleString("en-IN")})`
                        : "No expenses recorded yet"}
                    </span>
                  </p>
                  <p className="text-slate-300">
                    • Savings Rate:{" "}
                    <span className="text-yellow-400 font-semibold">
                      {totalIncome > 0
                        ? `${Math.max(0, Math.round((totalSavings / totalIncome) * 100))}%`
                        : "0%"}
                    </span>
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-300 mb-2">
                    Spending by Payment Mode
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {Object.entries(paymentBreakdown).map(([mode, val]) => (
                      <div
                        key={mode}
                        className="bg-slate-800/80 border border-slate-700/50 rounded-xl p-3 text-center"
                      >
                        <p className="text-xs text-slate-400">{mode}</p>
                        <p className="text-base font-bold text-white mt-1">
                          ₹{val.toLocaleString("en-IN")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-300 mb-2">
                    Category Expense Breakdown
                  </h3>
                  {categoryBreakdown.length === 0 ? (
                    <p className="text-xs text-slate-500">No expense categories to display.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {categoryBreakdown.map((cat) => {
                        const pct =
                          totalExpense > 0 ? Math.round((cat.value / totalExpense) * 100) : 0;
                        return (
                          <div key={cat.name}>
                            <div className="flex justify-between text-xs mb-1">
                              <span>{cat.name}</span>
                              <span className="text-slate-400">
                                ₹{cat.value.toLocaleString("en-IN")} ({pct}%)
                              </span>
                            </div>
                            <div className="bg-slate-800 h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-indigo-500 h-full rounded-full"
                                style={{ width: `${pct}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg space-y-4">
                <h2 className="text-2xl font-semibold">Split Expense / Roommate Ledger</h2>

                <form onSubmit={handleAddSplit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Expense (e.g., Dinner, Wi-Fi)"
                      value={splitTitle}
                      onChange={(e) => setSplitTitle(e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Friend / Roommate Name"
                      value={splitFriend}
                      onChange={(e) => setSplitFriend(e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      placeholder="Total Bill ₹"
                      value={splitTotal}
                      onChange={(e) => setSplitTotal(e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      required
                    />
                    <input
                      type="number"
                      min="2"
                      placeholder="Split Ways"
                      value={splitPeopleCount}
                      onChange={(e) => setSplitPeopleCount(e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      required
                    />
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 rounded-xl cursor-pointer"
                    >
                      Add Split
                    </button>
                  </div>
                </form>

                {splitEntries.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    Track shared PG or canteen bills here.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[320px] overflow-y-auto">
                    {splitEntries.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between bg-slate-800/80 px-4 py-3 rounded-xl border border-slate-700/50"
                      >
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              item.settled ? "line-through text-slate-500" : "text-white"
                            }`}
                          >
                            {item.friend} owes ₹{item.owed.toLocaleString("en-IN")}
                          </p>
                          <p className="text-xs text-slate-400">
                            {item.title} (Total ₹{item.total}) • {item.date}
                          </p>
                        </div>
                        <button
                          onClick={() => toggleSplitSettled(item.id)}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                            item.settled
                              ? "bg-slate-700 text-slate-300"
                              : "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                          }`}
                        >
                          {item.settled ? "Settled" : "Mark Paid"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "data" && (
            <div className="space-y-6">
              {/* Monthly Spending Bar Chart */}
              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h2 className="text-2xl font-semibold">Monthly Spending Comparison</h2>
                    <p className="text-sm text-slate-400 mt-1">
                      Visual breakdown of expenses across months to spot your highest spending month.
                    </p>
                  </div>

                  {highestSpendMonth && (
                    <span className="self-start sm:self-auto text-xs bg-red-500/15 border border-red-500/40 text-red-300 font-semibold px-3.5 py-1.5 rounded-full">
                      Highest Spend: {highestSpendMonth.label} (₹
                      {highestSpendMonth.total.toLocaleString("en-IN")})
                    </span>
                  )}
                </div>

                {monthlyExpenseChartData.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-400 bg-slate-950/60 rounded-xl border border-slate-800">
                    No expense records yet. Add expenses across months to compare spending bars here.
                  </div>
                ) : (
                  <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5">
                    <div className="flex items-end gap-4 sm:gap-6 h-56 pt-8 pb-2 overflow-x-auto">
                      {monthlyExpenseChartData.map((item) => {
                        const isPeak = highestSpendMonth && item.key === highestSpendMonth.key;
                        const heightPct =
                          maxMonthlySpend > 0
                            ? Math.max(12, Math.round((item.total / maxMonthlySpend) * 100))
                            : 12;

                        return (
                          <div
                            key={item.key}
                            className="flex-1 min-w-[76px] h-full flex flex-col items-center justify-end gap-2"
                          >
                            {/* Peak Tag + Amount */}
                            <div className="text-center">
                              {isPeak && (
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-red-400 mb-0.5">
                                  Peak
                                </span>
                              )}
                              <span
                                className={`text-xs font-bold ${
                                  isPeak ? "text-red-400" : "text-slate-300"
                                }`}
                              >
                                ₹{item.total.toLocaleString("en-IN")}
                              </span>
                            </div>

                            {/* Vertical Bar */}
                            <div className="w-full max-w-[54px] flex-1 flex items-end">
                              <div
                                style={{ height: `${heightPct}%` }}
                                className={`w-full rounded-t-xl transition-all duration-300 ${
                                  isPeak
                                    ? "bg-gradient-to-t from-red-600 to-rose-400 shadow-lg shadow-red-500/20"
                                    : "bg-gradient-to-t from-indigo-600 to-indigo-400"
                                }`}
                              ></div>
                            </div>

                            {/* Month Label */}
                            <span
                              className={`text-xs font-medium whitespace-nowrap ${
                                isPeak ? "text-white font-semibold" : "text-slate-400"
                              }`}
                            >
                              {item.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Export Excel Statement Card */}
              <div className="max-w-xl bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg space-y-5">
                <h2 className="text-2xl font-semibold">Export Excel Statement</h2>
                <p className="text-sm text-slate-400">
                  Download a formatted Excel report with summary totals, color-coded entries, and
                  styled tables for your currently selected sidebar period.
                </p>

                <button
                  onClick={exportStyledExcel}
                  className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-6 rounded-xl text-sm transition cursor-pointer"
                >
                  Download Excel Statement (.xls)
                </button>

                {statusMsg && (
                  <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 rounded-lg">
                    {statusMsg}
                  </p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;