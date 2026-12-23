
export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center justify-between px-8 py-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold tracking-wide">PROWIDER</h1>

        <div className="flex gap-6 items-center">
          <a href="/" className="hover:text-blue-400">Home</a>
          <a href="/request-service" className="hover:text-blue-400">
            Request Service
          </a>
          <a href="/dashboard" className="hover:text-blue-400">
            Dashboard
          </a>
        </div>
      </nav>

      <section className="max-w-6xl mx-auto px-8 py-28">
        <p className="text-blue-400 font-semibold tracking-widest">
          LEAD GENERATION & DISTRIBUTION
        </p>

        <h2 className="text-5xl md:text-7xl font-bold mt-6 leading-tight">
          The Right Lead.
          <br />
          The Right Provider.
        </h2>

        <p className="text-slate-400 text-lg mt-6 max-w-xl">
          Prowider connects customers with service providers through
          intelligent and automatic lead distribution.
        </p>

        <div className="flex flex-wrap gap-4 mt-10">
          <a
            href="/request-service"
            className="bg-blue-600 hover:bg-blue-700 px-7 py-3 rounded-lg font-semibold"
          >
            Request a Service
          </a>

          <a
            href="/dashboard"
            className="border border-slate-600 hover:bg-slate-800 px-7 py-3 rounded-lg font-semibold"
          >
            Open Provider Dashboard
          </a>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-8 pb-24 grid md:grid-cols-3 gap-6">
        {[
          {
            title: "Submit Enquiries",
            description: "Customers submit their service requirements online.",
            link: "/request-service",
          },
          {
            title: "Automatic Distribution",
            description: "Eligible providers receive leads through fair rotation.",
            link: "/dashboard",
          },
          {
            title: "Track Performance",
            description: "Monitor provider assignments and monthly quotas.",
            link: "/dashboard",
          },
        ].map((item) => (
          <a
            key={item.title}
            href={item.link}
            className="bg-slate-900 border border-slate-800 rounded-xl p-7 hover:border-blue-500 transition"
          >
            <h3 className="text-xl font-semibold">{item.title}</h3>
            <p className="text-slate-400 mt-3">{item.description}</p>
          </a>
        ))}
      </section>

      <footer className="border-t border-slate-800 text-center text-slate-500 p-6">
        © 2026 Prowider. All rights reserved.
      </footer>
    </main>
  );
}
