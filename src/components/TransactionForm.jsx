import { useContext, useState } from "react"
import { FinanceContext } from "../context/FinanceContext"

function TransactionForm() {

  const { addTransaction } = useContext(FinanceContext)

  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [type, setType] = useState("income")

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!title || !amount) return

    const newTransaction = {
      id: Date.now(),
      title,
      amount: Number(amount),
      type,
    }

    addTransaction(newTransaction)

    setTitle("")
    setAmount("")
    setType("income")
  }

  return (
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg">

      <h2 className="text-2xl font-semibold mb-4">
        Add Transaction
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none text-white"
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none text-white"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none text-white"
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-500 transition-all rounded-xl p-3 font-semibold"
        >
          Add Transaction
        </button>

      </form>

    </div>
  )
}

export default TransactionForm