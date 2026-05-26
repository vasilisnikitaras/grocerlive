export default function ShoppingList({ items, onToggleBought, onDelete }) {
  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {items.map((item) => (
        <li
          key={item.id}
          style={{
            marginBottom: "10px",
            padding: "10px",
            background: "#f3f3f3",
            borderRadius: "5px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>
            {item.name}{" "}
            <small style={{ color: "#777" }}>
              (added by {item.added_by})
            </small>
          </span>

          <div>
            <button
              onClick={() => onToggleBought(item)}
              style={{ marginRight: "10px" }}
            >
              {item.bought ? "Ξαναβάλε" : "Το πήρα"}
            </button>

            <button onClick={() => onDelete(item)}>Διαγραφή</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
