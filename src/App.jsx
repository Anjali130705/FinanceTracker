import Navbar from "./components/Navbar"
import SummaryCards from "./components/SummaryCards"
import TransactionForm from "./components/TransactionForm"
import TransactionList from "./components/TransactionList"
import ExpenseChart from "./components/ExpenseChart"

function App() {

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Navbar */}
      <Navbar />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Heading */}
        <div className="mb-8">

          <h1 className="text-4xl font-bold">
            FinTrack Pro
          </h1>

          <p className="text-slate-400 mt-2">
            Manage your income, expenses and savings easily.
          </p>

        </div>

        {/* Summary Cards */}
        <SummaryCards />

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">

          {/* Left Section */}
          <div className="lg:col-span-2 space-y-6">

            {/* Transaction List */}
            <TransactionList />

            {/* Expense Chart */}
            <ExpenseChart />

          </div>

          {/* Right Section */}
          <div>

            <TransactionForm />

            {/* Savings Card */}
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg mt-6">

              <h2 className="text-2xl font-semibold mb-4">
                Savings Goal
              </h2>

              <div className="bg-slate-800 rounded-full h-4 overflow-hidden">

                <div className="bg-green-500 h-full w-3/5 rounded-full"></div>

              </div>

              <div className="flex justify-between mt-3 text-sm text-slate-400">

                <span>₹12,000 Saved</span>

                <span>60%</span>

              </div>

            </div>

            {/* Quick Stats */}
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg mt-6">

              <h2 className="text-2xl font-semibold mb-4">
                Quick Tips
              </h2>

              <ul className="space-y-3 text-slate-400">

                <li>
                  • Track daily expenses regularly
                </li>

                <li>
                  • Save at least 20% income
                </li>

                <li>
                  • Avoid unnecessary spending
                </li>

                <li>
                  • Monitor monthly analytics
                </li>

              </ul>

            </div>

          </div>

        </div>

      </div>

    </div>
  )
}

export default App