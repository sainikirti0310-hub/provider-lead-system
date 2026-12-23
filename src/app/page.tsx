export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <section className="max-w-3xl w-full text-center">
        <p className="text-blue-400 font-bold tracking-widest">PROWIDER</p>
        <h1 className="text-5xl font-bold mt-4">Lead Generation & Distribution</h1>
        <p className="text-slate-300 mt-5 text-lg">Connect customer enquiries with the right service providers.</p>
        <div className="grid sm:grid-cols-3 gap-4 mt-10">
          <a href="/request-service" className="bg-blue-600 hover:bg-blue-700 rounded-xl p-5 font-semibold">Request a Service</a>
          <a href="/dashboard" className="bg-white text-slate-900 hover:bg-slate-200 rounded-xl p-5 font-semibold">Provider Dashboard</a>
          <a href="/test-tools" className="bg-slate-800 hover:bg-slate-700 rounded-xl p-5 font-semibold">Payment Test Tools</a>
        </div>
      </section>
    </main>
  );
}
