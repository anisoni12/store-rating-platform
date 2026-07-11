export default function SortableHeader({ label, field, sortBy, order, onSort }) {
  const isActive = sortBy === field;
  return (
    <th
      onClick={() => onSort(field)}
      className="px-4 py-2 text-left cursor-pointer select-none hover:bg-gray-100"
    >
      {label} {isActive ? (order === "asc" ? "▲" : "▼") : ""}
    </th>
  );
}
