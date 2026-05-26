import { useEffect, useState } from "react"
import { supabase } from "./supabaseClient"

function App() {

  // -----------------------------
  // 🌍 LANGUAGE STATE
  // -----------------------------
  const autoLang = navigator.language.startsWith("el")
    ? "el"
    : navigator.language.startsWith("fr")
    ? "fr"
    : navigator.language.startsWith("fi")
    ? "fi"
    : "en"

  const [language, setLanguage] = useState(localStorage.getItem("language") || autoLang)

  // -----------------------------
  // 🧠 ALL HOOKS AT THE TOP
  // -----------------------------
  const [t, setT] = useState(null)
  const [items, setItems] = useState([])
  const [newItem, setNewItem] = useState("")
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark")
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  // -----------------------------
  // LOAD TRANSLATIONS (FIXED)
  // -----------------------------
  useEffect(() => {
    import(`./locales/${language}.json`).then((module) => {
      setT(module.default)   // ⭐ FIX HERE
    })
    localStorage.setItem("language", language)
  }, [language])

  // -----------------------------
  // APPLY THEME
  // -----------------------------
  useEffect(() => {
    document.body.style.backgroundColor = theme === "dark" ? "#111" : "#fff"
    document.body.style.color = theme === "dark" ? "#eee" : "#000"
    localStorage.setItem("theme", theme)
  }, [theme])

  // -----------------------------
  // FETCH ITEMS
  // -----------------------------
  const fetchItems = async () => {
    const { data, error } = await supabase
      .from("items")
      .select("*")
      .order("id", { ascending: true })

    if (!error) setItems(data)
  }

  useEffect(() => {
    fetchItems()
  }, [])

  // -----------------------------
  // REALTIME SUBSCRIPTION
  // -----------------------------
  useEffect(() => {
    const channel = supabase
      .channel("items-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "items" },
        () => {
          fetchItems()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  // -----------------------------
  // ADD ITEM
  // -----------------------------
  const addItem = async () => {
    if (newItem.trim() === "") return

    await supabase.from("items").insert([{ name: newItem, bought: false }])
    setNewItem("")
  }

  // -----------------------------
  // TOGGLE BOUGHT
  // -----------------------------
  const toggleBought = async (item) => {
    await supabase
      .from("items")
      .update({ bought: !item.bought })
      .eq("id", item.id)
  }

  // -----------------------------
  // DELETE ITEM
  // -----------------------------
  const deleteItem = async (id) => {
    await supabase.from("items").delete().eq("id", id)
    setConfirmDeleteId(null)
  }

  // -----------------------------
  // SAFE LOADING
  // -----------------------------
  if (!t) {
    return <p style={{ color: theme === "dark" ? "white" : "black" }}>Loading...</p>
  }

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "auto" }}>

      {/* THEME SWITCH */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        style={{
          padding: "8px 14px",
          background: theme === "dark" ? "#444" : "#ddd",
          color: theme === "dark" ? "#fff" : "#000",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
          float: "right",
          marginLeft: "10px"
        }}
      >
        {theme === "dark" ? "☀️" : "🌙"}
      </button>

      {/* LANGUAGE SWITCH */}
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        style={{
          padding: "8px",
          background: theme === "dark" ? "#444" : "#ddd",
          color: theme === "dark" ? "#fff" : "#000",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
          float: "right"
        }}
      >
        <option value="en">🇬🇧 EN</option>
        <option value="el">🇬🇷 EL</option>
        <option value="fr">🇫🇷 FR</option>
        <option value="fi">🇫🇮 FI</option>
      </select>

      <h1 style={{ clear: "both" }}>🛒 {t.title}</h1>

      {/* Add item input */}
      <input
        type="text"
        placeholder={t.placeholder}
        value={newItem}
        onChange={(e) => setNewItem(e.target.value)}
        style={{
          padding: "10px",
          width: "70%",
          marginRight: "10px",
          background: theme === "dark" ? "#222" : "#eee",
          color: theme === "dark" ? "#fff" : "#000",
          border: "1px solid #444",
          borderRadius: "4px"
        }}
      />

      <button
        onClick={addItem}
        style={{
          padding: "10px 16px",
          background: theme === "dark" ? "#444" : "#ccc",
          color: theme === "dark" ? "#fff" : "#000",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer"
        }}
      >
        {t.add}
      </button>

      {items.length === 0 && <p>{t.empty}</p>}

      <ul style={{ marginTop: "20px", paddingLeft: "20px" }}>
        {items.map((item) => (
          <li
            key={item.id}
            style={{
              marginTop: "10px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              textDecoration: item.bought ? "line-through" : "none",
              color: item.bought ? "#4caf50" : theme === "dark" ? "#fff" : "#000"
            }}
          >
            {item.name}

            <div style={{ display: "flex", gap: "8px" }}>

              {/* BOUGHT BUTTON */}
              <button
                onClick={() => toggleBought(item)}
                style={{
                  background: item.bought ? "#4caf50" : "#555",
                  color: "#fff",
                  border: "none",
                  padding: "6px 10px",
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                {item.bought ? "✔" : "○"}
              </button>

              {/* DELETE BUTTON OR CONFIRM */}
              {confirmDeleteId === item.id ? (
                <>
                  <button
                    onClick={() => deleteItem(item.id)}
                    style={{
                      background: "#900",
                      color: "#fff",
                      border: "none",
                      padding: "6px 10px",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    ✔
                  </button>

                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    style={{
                      background: "#555",
                      color: "#fff",
                      border: "none",
                      padding: "6px 10px",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    ✖
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setConfirmDeleteId(item.id)}
                  style={{
                    background: "#900",
                    color: "#fff",
                    border: "none",
                    padding: "6px 10px",
                    borderRadius: "4px",
                    cursor: "pointer"
                  }}
                >
                  🗑
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
