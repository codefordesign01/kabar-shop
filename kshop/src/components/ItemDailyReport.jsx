import { useState, useEffect } from "react";
import { SHOP_ITEMS, subscribeToTodaySales, deleteSaleRecord } from "../firebase/sales";

export default function ItemDailyReport({ onClose }) {
  const [sales, setSales] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    const unsub = subscribeToTodaySales((data) => setSales(data));
    return () => unsub();
  }, []);

  // Per item totals
  const itemStats = SHOP_ITEMS.map(item => {
    const itemSales = sales.filter(s => s.itemId === item.id);
    const total = itemSales.reduce((sum, s) => sum + Number(s.amount), 0);
    return { ...item, itemSales, total, count: itemSales.length };
  }).sort((a, b) => b.total - a.total);

  const grandTotal = sales.reduce((sum, s) => sum + Number(s.amount), 0);

  const handleDelete = async (id) => {
    if (window.confirm("Delete karna chahte ho?")) {
      await deleteSaleRecord(id);
    }
  };

  // Selected item ki detail
  const activeItem = selectedItem
    ? itemStats.find(i => i.id === selectedItem)
    : null;

  return (
    <div style={styles.overlay}>
      <div style={styles.sheet}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.handleBar} />
          <div style={styles.headerRow}>
            <div>
              <div style={styles.title}>
                {activeItem ? `${activeItem.emoji} ${activeItem.name}` : "📊 Aaj ki Item Report"}
              </div>
              <div style={styles.subtitle}>
                {activeItem
                  ? `${activeItem.count} records • Rs. ${activeItem.total.toLocaleString()}`
                  : `Kul: Rs. ${grandTotal.toLocaleString()} • ${sales.length} records`}
              </div>
            </div>
            <button style={styles.closeBtn} onClick={activeItem ? () => setSelectedItem(null) : onClose}>
              {activeItem ? "← Wapis" : "✕"}
            </button>
          </div>
        </div>

        <div style={styles.body}>
          {/* ITEM DETAIL VIEW */}
          {activeItem ? (
            <div>
              {/* Summary card */}
              <div style={{ ...styles.detailHeader, borderColor: activeItem.color }}>
                <div style={styles.detailEmoji}>{activeItem.emoji}</div>
                <div style={styles.detailStats}>
                  <div style={{ ...styles.detailTotal, color: activeItem.color }}>
                    Rs. {activeItem.total.toLocaleString()}
                  </div>
                  <div style={styles.detailMeta}>
                    {activeItem.count} dafa kharida • Avg: Rs. {activeItem.count > 0 ? Math.round(activeItem.total / activeItem.count).toLocaleString() : 0}
                  </div>
                </div>
              </div>

              {/* Timeline */}
              {activeItem.itemSales.length === 0 ? (
                <div style={styles.empty}>Aaj koi sale nahi hui.</div>
              ) : (
                <div>
                  <div style={styles.timelineTitle}>⏱ Aaj ka timeline</div>
                  {activeItem.itemSales.map((sale, idx) => (
                    <div key={sale.id} style={styles.timelineRow}>
                      <div style={{ ...styles.timelineDot, background: activeItem.color }} />
                      <div style={styles.timelineContent}>
                        <div style={styles.timelineTime}>{sale.time}</div>
                        {sale.note && <div style={styles.timelineNote}>📝 {sale.note}</div>}
                      </div>
                      <div style={{ ...styles.timelineAmt, color: activeItem.color }}>
                        Rs. {Number(sale.amount).toLocaleString()}
                      </div>
                      <button style={styles.delBtn} onClick={() => handleDelete(sale.id)}>🗑</button>
                    </div>
                  ))}
                  {/* Running total */}
                  <div style={styles.runningTotal}>
                    <span style={{ color: "#888" }}>Kul:</span>
                    <span style={{ color: activeItem.color, fontWeight: 700 }}>
                      {" "}Rs. {activeItem.total.toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ITEMS LIST VIEW */
            <div>
              {/* Grand total bar */}
              <div style={styles.grandBar}>
                <span style={styles.grandLabel}>Aaj ka Total</span>
                <span style={styles.grandAmt}>Rs. {grandTotal.toLocaleString()}</span>
              </div>

              {/* Items with sales first */}
              {itemStats.filter(i => i.total > 0).length === 0 && (
                <div style={styles.empty}>Aaj koi sale nahi hui abhi tak.</div>
              )}

              {itemStats.map(item => {
                const pct = grandTotal > 0 ? Math.round((item.total / grandTotal) * 100) : 0;
                return (
                  <button
                    key={item.id}
                    style={{
                      ...styles.itemRow,
                      opacity: item.total === 0 ? 0.4 : 1,
                      borderLeftColor: item.color,
                    }}
                    onClick={() => item.total > 0 && setSelectedItem(item.id)}
                  >
                    <span style={styles.itemEmoji}>{item.emoji}</span>
                    <div style={styles.itemInfo}>
                      <div style={styles.itemName}>{item.name}</div>
                      <div style={styles.itemMeta}>
                        {item.count > 0 ? `${item.count} record` : "aaj kuch nahi"}
                      </div>
                      {item.total > 0 && (
                        <div style={styles.barWrap}>
                          <div style={{ ...styles.bar, width: `${pct}%`, background: item.color }} />
                        </div>
                      )}
                    </div>
                    <div style={styles.itemRight}>
                      {item.total > 0 && (
                        <>
                          <div style={{ ...styles.itemTotal, color: item.color }}>
                            Rs. {item.total.toLocaleString()}
                          </div>
                          <div style={styles.itemPct}>{pct}%</div>
                          <div style={styles.arrow}>›</div>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.6)", zIndex: 1000,
    display: "flex", alignItems: "flex-end",
  },
  sheet: {
    width: "100%", maxHeight: "92vh",
    background: "#1a1a2e", borderRadius: "20px 20px 0 0",
    display: "flex", flexDirection: "column",
    border: "1px solid #2a2a3e",
  },
  handleBar: {
    width: "40px", height: "4px", background: "#333",
    borderRadius: "2px", margin: "10px auto 0",
  },
  header: {
    padding: "0 1.25rem 1rem",
    borderBottom: "1px solid #2a2a3e",
    flexShrink: 0,
  },
  headerRow: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "10px" },
  title: { fontSize: "1.1rem", fontWeight: "700", color: "#fff" },
  subtitle: { fontSize: "0.78rem", color: "#888", marginTop: "3px" },
  closeBtn: {
    background: "#2a2a3e", border: "none", borderRadius: "10px",
    color: "#aaa", fontSize: "0.9rem", cursor: "pointer",
    padding: "6px 12px",
  },
  body: { overflowY: "auto", padding: "1rem 1.25rem 2rem", flex: 1 },
  grandBar: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    background: "#0a1628", border: "1px solid #1a3a5c",
    borderRadius: "12px", padding: "0.85rem 1.1rem", marginBottom: "1rem",
  },
  grandLabel: { fontSize: "0.85rem", color: "#888" },
  grandAmt: { fontSize: "1.2rem", fontWeight: "800", color: "#00e5ff" },
  itemRow: {
    display: "flex", alignItems: "center", gap: "10px",
    width: "100%", background: "#12122a",
    border: "none", borderLeft: "3px solid",
    borderRadius: "10px", padding: "0.85rem",
    marginBottom: "8px", cursor: "pointer",
    textAlign: "left",
  },
  itemEmoji: { fontSize: "1.6rem", flexShrink: 0 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: "0.9rem", fontWeight: "600", color: "#fff" },
  itemMeta: { fontSize: "0.72rem", color: "#666", marginTop: "2px" },
  barWrap: {
    height: "4px", background: "#2a2a3e",
    borderRadius: "2px", marginTop: "6px", overflow: "hidden",
  },
  bar: { height: "100%", borderRadius: "2px", transition: "width 0.4s" },
  itemRight: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px" },
  itemTotal: { fontSize: "0.95rem", fontWeight: "700" },
  itemPct: { fontSize: "0.7rem", color: "#666" },
  arrow: { fontSize: "1.2rem", color: "#444" },
  empty: { textAlign: "center", color: "#555", padding: "3rem", fontSize: "0.9rem" },
  // Detail view
  detailHeader: {
    display: "flex", gap: "14px", alignItems: "center",
    background: "#12122a", borderRadius: "14px",
    border: "2px solid", padding: "1.1rem",
    marginBottom: "1.25rem",
  },
  detailEmoji: { fontSize: "3rem" },
  detailStats: { flex: 1 },
  detailTotal: { fontSize: "1.8rem", fontWeight: "800" },
  detailMeta: { fontSize: "0.78rem", color: "#888", marginTop: "4px" },
  timelineTitle: { fontSize: "0.82rem", color: "#888", fontWeight: "600", marginBottom: "0.75rem" },
  timelineRow: {
    display: "flex", alignItems: "center", gap: "10px",
    background: "#12122a", borderRadius: "10px",
    padding: "0.8rem", marginBottom: "8px",
  },
  timelineDot: { width: "10px", height: "10px", borderRadius: "50%", flexShrink: 0 },
  timelineContent: { flex: 1 },
  timelineTime: { fontSize: "0.88rem", color: "#ccc", fontWeight: "500" },
  timelineNote: { fontSize: "0.75rem", color: "#888", marginTop: "2px" },
  timelineAmt: { fontSize: "0.95rem", fontWeight: "700" },
  delBtn: { background: "none", border: "none", cursor: "pointer", fontSize: "1rem", opacity: 0.5 },
  runningTotal: {
    textAlign: "right", padding: "0.75rem 0.5rem 0",
    borderTop: "1px solid #2a2a3e", fontSize: "0.95rem",
  },
};
