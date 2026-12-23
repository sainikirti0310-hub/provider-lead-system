
"use client";

import { useEffect, useMemo, useState } from "react";

type Data = {
  providers?: any[];
  services?: any[];
  leads?: any[];
};

export default function Dashboard() {
  const [data, setData] = useState<Data>({
    providers: [],
    services: [],
    leads: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [page, setPage] = useState(1);

  async function loadDashboard() {
    try {
      const response = await fetch("/api/dashboard", {
        cache: "no-store",
      });

      if (!response.ok) throw new Error("Unable to load dashboard data.");

      const result = await response.json();

      setData({
        providers: result.providers ?? [],
        services: result.services ?? [],
        leads: result.leads ?? result.assignments ?? [],
      });

      setError("");
    } catch {
      setError("Dashboard data could not be loaded. Please refresh.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadDashboard, 5000);
    return () => clearInterval(interval);
  }, []);

  const providers = data.providers ?? [];
  const services = data.services ?? [];
  const leads = data.leads ?? [];

  const totalLeads = leads.length;

  const filteredLeads = useMemo(() => {
    return leads.filter((lead: any) => {
      const customer = lead.customerName ?? lead.lead?.customerName ?? "";
      const mobile = lead.mobile ?? lead.lead?.mobile ?? "";
      const service =
        lead.service?.name ??
        lead.lead?.service?.name ??
        lead.serviceName ??
        "";

      const matchesSearch =
        `${customer} ${mobile}`.toLowerCase().includes(search.toLowerCase());

      const matchesService =
        serviceFilter === "All" || service === serviceFilter;

      return matchesSearch && matchesService;
    });
  }, [leads, search, serviceFilter]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const visibleLeads = filteredLeads.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const allocatedCount = leads.filter(
    (lead: any) =>
      lead.status === "ALLOCATED" ||
      lead.lead?.status === "ALLOCATED" ||
      lead.assignments?.length > 0
  ).length;

  const pendingCount = leads.filter(
    (lead: any) =>
      lead.status === "PENDING" || lead.lead?.status === "PENDING"
  ).length;

  return (
    <main className="min-h-screen bg-[#080710] text-white">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-purple-900/30 bg-[#0d0b18] p-6 lg:block">
        <h1 className="text-2xl font-black tracking-wider">
          PRO<span className="text-purple-500">WIDER</span>
        </h1>

        <p className="mt-2 text-xs tracking-widest text-gray-500">
          MANAGEMENT SYSTEM
        </p>

        <nav className="mt-12 space-y-3">
          <a href="/dashboard" className="block rounded-xl bg-purple-600/20 px-4 py-3 text-purple-300">
            ◈ Dashboard
          </a>
          <a href="/" className="block rounded-xl px-4 py-3 text-gray-400 hover:bg-purple-600/10 hover:text-white">
            ◈ Home
          </a>
          <a href="/request-service" className="block rounded-xl px-4 py-3 text-gray-400 hover:bg-purple-600/10 hover:text-white">
            ◈ Request Service
          </a>
          <a href="/test-tools" className="block rounded-xl px-4 py-3 text-gray-400 hover:bg-purple-600/10 hover:text-white">
            ◈ Test Tools
          </a>
        </nav>

        <div className="absolute bottom-8 left-6 right-6 text-xs text-gray-600">
          PROWIDER © 2026
        </div>
      </aside>

      <section className="lg:ml-64">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-purple-900/30 bg-[#0d0b18] px-6 py-6 md:px-10">
          <div>
            <p className="text-sm text-purple-400">OVERVIEW</p>
            <h2 className="mt-1 text-2xl font-bold">Provider Dashboard</h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-green-500/30 bg-green-500/10 px-3 py-2 text-xs text-green-400">
              ● Live Updates
            </span>
            <button
              onClick={() => {
                setLoading(true);
                loadDashboard();
              }}
              className="rounded-lg border border-purple-500/40 px-4 py-2 text-sm hover:bg-purple-600/20"
            >
              ↻ Refresh
            </button>
          </div>
        </header>

        <div className="p-6 md:p-10">
          {error && (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-24 text-center text-purple-300">
              Loading dashboard data...
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { title: "Total Providers", value: providers.length },
                  { title: "Total Services", value: services.length },
                  { title: "Total Leads", value: totalLeads },
                  { title: "Allocated Leads", value: allocatedCount },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-purple-900/40 bg-[#121020] p-6 shadow-lg shadow-purple-950/10">
                    <p className="text-sm text-gray-400">{item.title}</p>
                    <p className="mt-4 text-4xl font-bold text-white">
                      {item.value}
                    </p>
                    <div className="mt-4 h-1 w-12 rounded-full bg-purple-500" />
                  </div>
                ))}
              </div>

              <div className="mt-10 grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-purple-900/40 bg-[#121020] p-6">
                  <p className="text-sm text-gray-400">Pending Leads</p>
                  <p className="mt-3 text-3xl font-bold text-yellow-400">
                    {pendingCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-purple-900/40 bg-[#121020] p-6">
                  <p className="text-sm text-gray-400">Allocated Leads</p>
                  <p className="mt-3 text-3xl font-bold text-green-400">
                    {allocatedCount}
                  </p>
                </div>
              </div>

              <section className="mt-10">
                <div className="mb-5">
                  <h3 className="text-xl font-bold">Provider Management</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Monthly lead usage and provider availability
                  </p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-purple-900/40 bg-[#121020]">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-purple-900/20 text-gray-400">
                      <tr>
                        <th className="p-4">Provider</th>
                        <th className="p-4">Services</th>
                        <th className="p-4">Used</th>
                        <th className="p-4">Remaining</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {providers.map((provider: any, index: number) => {
                        const used =
                          provider.used ??
                          provider.monthlyUsage?.used ??
                          provider.usage?.used ??
                          0;
                        const quota = provider.quota ?? 10;

                        return (
                          <tr key={provider.id ?? index} className="border-t border-purple-900/20">
                            <td className="p-4 font-semibold">
                              {provider.name ?? `Provider ${index + 1}`}
                            </td>
                            <td className="p-4 text-gray-400">
                              {(provider.services ?? provider.providerServices ?? [])
                                .map((s: any) => s.service?.name ?? s.name ?? "")
                                .filter(Boolean)
                                .join(", ") || "—"}
                            </td>
                            <td className="p-4">{used}</td>
                            <td className="p-4 text-purple-300">
                              {Math.max(0, quota - used)}
                            </td>
                            <td className="p-4">
                              <span className={`rounded-full px-3 py-1 text-xs ${
                                provider.isActive === false
                                  ? "bg-red-500/10 text-red-400"
                                  : "bg-green-500/10 text-green-400"
                              }`}>
                                {provider.isActive === false ? "Inactive" : "Active"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {providers.length === 0 && (
                    <p className="p-8 text-center text-gray-500">
                      No providers found.
                    </p>
                  )}
                </div>
              </section>

              <section className="mt-10">
                <div className="mb-5">
                  <h3 className="text-xl font-bold">Lead Management</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Customer enquiries and distribution records
                  </p>
                </div>

                <div className="mb-5 flex flex-wrap gap-3">
                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search customer or mobile..."
                    className="min-w-[220px] flex-1 rounded-xl border border-purple-900/40 bg-[#121020] px-4 py-3 text-sm outline-none focus:border-purple-500"
                  />

                  <select
                    value={serviceFilter}
                    onChange={(e) => {
                      setServiceFilter(e.target.value);
                      setPage(1);
                    }}
                    className="rounded-xl border border-purple-900/40 bg-[#121020] px-4 py-3 text-sm outline-none"
                  >
                    <option>All</option>
                    {services.map((service: any) => (
                      <option key={service.id} value={service.name}>
                        {service.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-purple-900/40 bg-[#121020]">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-purple-900/20 text-gray-400">
                      <tr>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Mobile</th>
                        <th className="p-4">City</th>
                        <th className="p-4">Service</th>
                        <th className="p-4">Assigned Providers</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleLeads.map((item: any, index: number) => {
                        const lead = item.lead ?? item;
                        const assignments =
                          lead.assignments ?? item.assignments ?? [];

                        return (
                          <tr key={lead.id ?? index} className="border-t border-purple-900/20 hover:bg-purple-900/10">
                            <td className="p-4 font-medium">
                              {lead.customerName ?? "—"}
                            </td>
                            <td className="p-4 text-gray-400">
                              {lead.mobile ?? "—"}
                            </td>
                            <td className="p-4 text-gray-400">
                              {lead.city ?? "—"}
                            </td>
                            <td className="p-4">
                              {lead.service?.name ?? lead.serviceName ?? "—"}
                            </td>
                            <td className="p-4 text-purple-300">
                              {assignments
                                .map((a: any) => a.provider?.name ?? "")
                                .filter(Boolean)
                                .join(", ") || "Pending"}
                            </td>
                            <td className="p-4">
                              <span className="rounded-full bg-purple-500/10 px-3 py-1 text-xs text-purple-300">
                                {lead.status ?? "—"}
                              </span>
                            </td>
                            <td className="p-4 text-gray-400">
                              {lead.createdAt
                                ? new Date(lead.createdAt).toLocaleDateString()
                                : "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {filteredLeads.length === 0 && (
                    <p className="p-8 text-center text-gray-500">
                      No matching enquiries found.
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between text-sm text-gray-400">
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="rounded-lg border border-purple-900/40 px-4 py-2 disabled:opacity-30"
                    >
                      Previous
                    </button>
                    <button
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-lg border border-purple-900/40 px-4 py-2 disabled:opacity-30"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
