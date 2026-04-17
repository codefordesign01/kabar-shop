import { getItemName, SHOP_ITEMS } from "../firebase/sales";
import { deleteSaleRecord } from "../firebase/sales";

export default function DailySalesList({ sales, onDelete }) {
  if (!sales.length) {
    return (
      <div style={styles.empty}>
        Aaj koi sale nahi hui abhi tak.
      </div>
    );
  }

  // Item wise total
  const itemTotals = {};
  sales.forEach(s => {
    itemTotals[s.itemId] = (itemTotals[s.itemId] || 0) + Number(s.amount);
  });

  const grandTotal = sales.reduce((sum, s) => sum + Number(s.amount), 0);

  const handleDelete = async (id) => {
    if (window.confirm("Yeh record delete karna chahte ho?")) {
      await deleteSaleRecord(id);
      onDelete(id);
    }
  };

  return (
    <div style={styles.container}>
      {/* Item wise summary */}
      <div style={styles.summaryGrid}>
        {Object.entries(itemTotals).map(([itemId, total]) => {
          const item = SHOP_ITEMS.find(i => i.id === itemId);
          return (
            <div key={itemId} style={{ ...styles.summaryCard, borderColor: item?.color || "#555" }}>
              <span>{item?.emoji}</span>
              <div style={styles.summaryName}>{item?.name}</div>
              <div style={{ ...styles.summaryAmount, color: item?.color || "#fff" }}>
                Rs. {total.toLocaleString()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Grand Total */}
      <div style={styles.grandTotal}>
        🧮 Aaj ka Kul Total: <strong style={{ color: "#00e5ff" }}>Rs. {grandTotal.toLocaleString()}</strong>
      </div>

      {/* Timeline list */}
      <div style={styles.listTitle}>📋 Poori List (Time ke saath)</div>
      <div style={styles.list}>
        {sales.map(sale => {
          const item = SHOP_ITEMS.find(i => i.id === sale.itemId);
          return (
            <div key={sale.id} style={styles.row}>
              <span style={styles.rowEmoji}>{item?.emoji || "📦"}</span>
              <div style={styles.rowInfo}>
                <div style={styles.rowName}>{item?.name || sale.itemId}</div>
                <div style={styles.rowTime}>{sale.time}</div>
                {sale.note && <div style={styles.rowNote}>📝 {sale.note}</div>}
              </div>
              <div style={{ ...styles.rowAmount, color: item?.color || "#4fc3f7" }}>
                Rs. {Number(sale.amount).toLocaleString()}
              </div>
              <button style={styles.deleteBtn} onClick={() => handleDelete(sale.id)}>🗑</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: { padding: "0" },
  empty: {
    textAlign: "center", color: "#666",
    padding: "3rem", fontSize: "0.95rem",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
    gap: "10px", marginBottom: "1rem",
  },
  summaryCard: {
    background: "#12122a", borderRadius: "10px",
    border: "1px solid",
    padding: "0.8rem", textAlign: "center",
  },
  summaryName: { fontSize: "0.75rem", color: "#aaa", margin: "4px 0 2px" },
  summaryAmount: { fontSize: "0.9rem", fontWeight: "700" },
  grandTotal: {
    background: "#0a1628", border: "1px solid #1a3a5c",
    borderRadius: "10px", padding: "0.85rem 1.2rem",
    color: "#ccc", fontSize: "0.95rem", marginBottom: "1rem",
  },
  listTitle: {
    color: "#888", fontSize: "0.85rem",
    fontWeight: "600", marginBottom: "0.6rem",
  },
  list: { display: "flex", flexDirection: "column", gap: "8px" },
  row: {
    display: "flex", alignItems: "center", gap: "10px",
    background: "#12122a", borderRadius: "10px",
    padding: "0.75rem 1rem", border: "1px solid #222",
  },
  rowEmoji: { fontSize: "1.4rem" },
  rowInfo: { flex: 1 },
  rowName: { fontSize: "0.9rem", fontWeight: "600", color: "#fff" },
  rowTime: { fontSize: "0.75rem", color: "#666", marginTop: "2px" },
  rowNote: { fontSize: "0.75rem", color: "#888", marginTop: "2px" },
  rowAmount: { fontSize: "1rem", fontWeight: "700" },
  deleteBtn: {
    background: "none", border: "none",
    cursor: "pointer", fontSize: "1rem",
    opacity: 0.6, padding: "4px",
  },
};
