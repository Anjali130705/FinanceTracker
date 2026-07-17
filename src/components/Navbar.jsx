import { Wallet } from 'lucide-react'

const Navbar = () => {
  return (
    <div className="bg-slate-900 border-b border-slate-700 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <Wallet className="text-indigo-400" />
        <h1 className="text-xl font-bold">FinTrack Pro</h1>
      </div>

      <button className="bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-500 transition-all">
        Dashboard
      </button>
    </div>
  )
}

export default Navbar