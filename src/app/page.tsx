export default function Home() {
  return (
    <main className="min-h-screen bg-[#080710] text-white flex items-center justify-center p-6">
      <section className="max-w-3xl w-full text-center">
        <p className="font-black tracking-widest text-2xl">
          PRO<span className="text-purple-500">WIDER</span>
        </p>

        <p className="text-slate-300 mt-5 text-lg">
          Connect customer enquiries with the right service providers.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 mt-10">
          <a
            href="/request-service"
            className="bg-purple-600 hover:bg-purple-700 rounded-xl p-5 font-semibold"
          >
            Request a Service
          </a>

          <a
            href="/dashboard"
            className="bg-white text-slate-900 hover:bg-slate-200 rounded-xl p-5 font-semibold"
          >
            Provider Dashboard
          </a>

          <a
            href="/test-tools"
            className="bg-slate-800 hover:bg-slate-700 rounded-xl p-5 font-semibold"
          >
            Payment Test Tools
          </a>
        </div>
      </section>
    </main>
  );
}
