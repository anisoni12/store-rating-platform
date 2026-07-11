export default function StarRating({ value, onChange, readOnly = false }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex gap-1">
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => onChange && onChange(star)}
          className={`text-xl leading-none ${
            star <= value ? "text-yellow-500" : "text-gray-300"
          } ${readOnly ? "cursor-default" : "cursor-pointer hover:scale-110 transition"}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
