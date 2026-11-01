export default function Home() {
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4 text-[#1b1b1b]">
        Current Gaps
      </h2>
      <p className="mb-6 text-gray-700">
        Ranked opportunities based on public supply and demand signals.
      </p>
      <div className="border border-gray-300 rounded">
        <table className="w-full text-left">
          <thead className="bg-[#f0f0f0]">
            <tr>
              <th className="px-4 py-2 font-medium">Category</th>
              <th className="px-4 py-2 font-medium">Gap</th>
              <th className="px-4 py-2 font-medium">Confidence</th>
              <th className="px-4 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-gray-200">
              <td className="px-4 py-3">Home Services</td>
              <td className="px-4 py-3">HVAC maintenance capacity</td>
              <td className="px-4 py-3">Medium</td>
              <td className="px-4 py-3">Open</td>
            </tr>
            <tr className="border-t border-gray-200">
              <td className="px-4 py-3">Food</td>
              <td className="px-4 py-3">Evening prepared meal options</td>
              <td className="px-4 py-3">Low</td>
              <td className="px-4 py-3">Researching</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-8 text-sm text-gray-600">
        Data ingestion and Gap Analyst agent run next.
      </p>
    </div>
  );
}
