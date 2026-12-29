/** Placeholder table rows shown while the first page of data loads */
export default function SkeletonRows({ rows, columns }: { rows: number; columns: number }) {
  return Array.from({ length: rows }, (_, row) => (
    <tr key={row}>
      {Array.from({ length: columns }, (_, column) => (
        <td key={column} className="px-5 py-4">
          <div className="skeleton h-4 w-24" />
          {row === 0 && column === 0 && <span className="sr-only">Loading…</span>}
        </td>
      ))}
    </tr>
  ))
}
