import { useState } from "react";

export default function AddItemForm({ onAdd }) {
  const [name, setName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name);
    setName("");
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
      <input
        type="text"
        placeholder="Πρόσθεσε προϊόν..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ padding: "10px", width: "70%" }}
      />
      <button type="submit" style={{ padding: "10px" }}>
        Προσθήκη
      </button>
    </form>
  );
}
