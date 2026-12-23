"use client";

import { useState } from "react";

export default function TestTools() {
  const [secret, setSecret] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [status, setStatus] = useState("SUCCESS");
  const [result, setResult] = useState("");

  async function run(duplicate = false, invalid = false) {
    setResult("Processing...");
    const response = await fetch("/api/test-tools", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-test-secret": secret,
      },
      body: JSON.stringify({ paymentId, status, duplicate, invalid }),
    });
    const data = await response.json();
    setResult(JSON.stringify(data, null, 2));
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 flex justify-center items-center">
      <section className="bg-white rounded-xl shadow p-7 w-full max-w-xl space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Payment Test Tools</h1>
        <p className="text-sm text-slate-500">Restricted testing area. Configure the server secrets before use.</p>
        <input className="w-full border rounded p-3 text-black" type="password" placeholder="Test tools secret" value={secret} onChange={e => setSecret(e.target.value)} />
        <input className="w-full border rounded p-3 text-black" placeholder="Payment ID" value={paymentId} onChange={e => setPaymentId(e.target.value)} />
        <select className="w-full border rounded p-3 text-black bg-white" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="SUCCESS">Successful payment</option>
          <option value="FAILED">Failed payment</option>
        </select>
        <button onClick={() => run()} className="w-full bg-blue-600 text-white rounded p-3">Send webhook</button>
        <button onClick={() => run(true)} className="w-full bg-slate-800 text-white rounded p-3">Send duplicate webhook</button>
        <button onClick={() => run(false, true)} className="w-full bg-red-600 text-white rounded p-3">Test invalid signature</button>
        {result && <pre className="whitespace-pre-wrap break-all bg-slate-100 rounded p-3 text-xs text-slate-800">{result}</pre>}
        <a href="/" className="block text-blue-600 text-sm">Back home</a>
      </section>
    </main>
  );
}
