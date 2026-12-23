
const stats = [
  { label: "Total Leads", value: "1,284", change: "+12.8%" },
  { label: "Distributed Leads", value: "1,096", change: "+8.4%" },
  { label: "Active Providers", value: "24", change: "+4.2%" },
  { label: "Pending Leads", value: "188", change: "-2.1%" },
];

const leads = [
  { name: "Rahul Sharma", service: "Web Development", provider: "Tech Solutions", status: "Distributed" },
  { name: "Priya Verma", service: "Digital Marketing", provider: "Awaiting provider", status: "Pending" },
  { name: "Aman Gupta", service: "Graphic Design", provider: "Creative Studio", status: "Distributed" },
  { name: "Neha Singh", service: "Web Development", provider: "Awaiting provider", status: "Pending" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0b0b14] text-white flex">
      <aside className="w-64 border-r border-white/10 p-6 hidden md:block">
        <h1 className="text-2xl font-bold">
          <span className="text-violet-400">Lead</span>Flow.
        </h1>
        <p className="text-xs text-gray-500 mt-2">DISTRIBUTION PLATFORM</p>

        <nav className="mt-12 space-y-3 text-sm">
          {["Overview", "Leads", "Providers", "Subscriptions", "Settings"].map((item, i) => (
            <div
              key={item}
              className={`rounded-xl px-4 py-3 ${
                i === 0 ? "bg-violet-600 text-white" : "text-gray-400 hover:bg-white/5"
              }`}
            >
              {item}
            </div>
          ))}
        </nav>

        <div className="mt-20 rounded-xl bg-violet-500/10 border border-violet-500/20 p-4">
          <p className="text-sm font-semibold">Need assistance?</p>
          <p className="text-xs text-gray-400 mt-2">Manage your lead distribution efficiently.</p>
        </div>
      </aside>

      <section className="flex-1 p-6 md:p-10">
        <header className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <p className="text-sm text-gray-500">Dashboard / Overview</p>
            <h2 className="text-3xl font-bold mt-2">Dashboard</h2>
            <p className="text-gray-400 text-sm mt-1">
              Welcome back. Here's what's happening today.
            </p>
          </div>
          <button className="bg-violet-600 hover:bg-violet-500 rounded-xl px-5 py-3 text-sm font-medium">
            + New Lead
          </button>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-[#131321] p-6">
              <p className="text-sm text-gray-400">{stat.label}</p>
              <h3 className="text-3xl font-bold mt-4">{stat.value}</h3>
              <p className="text-xs text-violet-400 mt-3">{stat.change} from last month</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-[#131321] p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold">Recent Leads</h3>
              <p className="text-sm text-gray-500 mt-1">Latest customer enquiries</p>
            </div>
            <button className="text-sm text-violet-400">View all</button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b border-white/10">
                <tr>
                  <th className="py-4">Customer</th>
                  <th className="py-4">Service</th>
                  <th className="py-4">Provider</th>
                  <th className="py-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.name} className="border-b border-white/5">
                    <td className="py-5 font-medium">{lead.name}</td>
                    <td className="py-5 text-gray-400">{lead.service}</td>
                    <td className="py-5 text-gray-400">{lead.provider}</td>
                    <td className="py-5">
                      <span className={`rounded-full px-3 py-1 text-xs ${
                        lead.status === "Distributed"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}>
                        {lead.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}