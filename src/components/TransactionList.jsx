import { useContext } from "react"
import { FinanceContext } from "../context/FinanceContext"

function TransactionList() {

  const { transactions } = useContext(FinanceContext)

  return (
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg">

      <h2 className="text-2xl font-semibold mb-4">
        Recent Transactions
      </h2>

      <div className="space-y-4">

        {transactions.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between bg-slate-800 p-4 rounded-xl"
          >

            <div>
              <h3 className="font-semibold">
                {item.title}
              </h3>

              <p className="text-sm text-slate-400">
                {item.type}
              </p>
            </div>

            <p
              className={
                item.type === "income"
                  ? "text-green-400 font-bold"
                  : "text-red-400 font-bold"
              }
            >
              ₹ {item.amount}
            </p>

          </div>
        ))}

      </div>

    </div>
  )
}

export default TransactionList