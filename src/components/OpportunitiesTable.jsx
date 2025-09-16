import React from 'react'

export default function OpportunitiesTable({ opportunities }) {
  return (
    <div className="mt-8">
      <h3 className="mb-3 text-lg font-semibold">Opportunities</h3>
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-3 py-2 font-medium">ID</th>
              <th className="px-3 py-2 font-medium">Name</th>
              <th className="px-3 py-2 font-medium">Stage</th>
              <th className="px-3 py-2 font-medium">Amount</th>
              <th className="px-3 py-2 font-medium">Account</th>
            </tr>
          </thead>
          <tbody>
            {opportunities.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-gray-500">
                  No opportunities yet.
                </td>
              </tr>
            ) : (
              opportunities.map((o) => (
                <tr key={o.id} className="border-t">
                  <td className="px-3 py-2">{o.id}</td>
                  <td className="px-3 py-2">{o.name}</td>
                  <td className="px-3 py-2">{o.stage}</td>
                  <td className="px-3 py-2">{o.amount ? Intl.NumberFormat().format(o.amount) : '—'}</td>
                  <td className="px-3 py-2">{o.accountName}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
