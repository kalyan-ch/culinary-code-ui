const cuisines = [
  "Italian",
  "Mexican",
  "Indian",
  "Thai",
  "Japanese",
  "Mediterranean",
  "American",
  "French",
];

export default function Sidebar() {
  return (
    <aside className="card p-5 sm:p-6" aria-label="Recipe filters">
      <fieldset>
        <legend className="font-heading text-lg mb-3">Cuisines</legend>
        <div className="flex flex-col gap-2">
          {cuisines.map((cuisine) => (
            <label
              key={cuisine}
              className="flex items-center gap-2 text-sm text-surface-foreground"
            >
              <input
                type="checkbox"
                name="cuisine"
                value={cuisine}
                className="h-4 w-4 accent-primary"
              />
              {cuisine}
            </label>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}
