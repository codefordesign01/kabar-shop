import { useState, useEffect } from "react";
import { getMonthSales, SHOP_ITEMS } from "../firebase/sales";

export default function MonthlyView({ onClose }) {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSales();
  }, [month]);

  const fetchSales = async () => {
    setLoading(true);
    try {
      const data = await getMonthSales(month);
      setSales(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  // Item wise totals
  const itemTotals = {};
  sales.forEach(s => {
    itemTotals[s.itemId] = (itemTotals[s.itemId] || 0) + Number(s.amount);
  });

  // Day wise totals
  const dayTotals = {};
  sales.forEach(s => {
    const day = s.date?.split("-")[2] || "?";
    dayTotals[day] = (dayTotals[day] || 0) + Number(s.amount);
  });

  const grandTotal = sales.reduce((sum, s) => sum + Number(s.amount), 0);
  const avgPerDay = Object.keys(dayTotals).length > 0
    ? Math.round(grandTotal / Object.keys(dayTotals).length)
    : 0;

  const [yr, mn] = month.split("-");
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthLabel = `${monthNames[parseInt(mn) - 1]} ${yr}`;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <div>
            <div style={styles.title}>📅 Mahana Report</div>
            <div style={styles.subtitle}>{monthLabel}</div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.controls}>
          <label style={styles.label}>Month chunno:</label>
          <input
            type="month" value={month}
            onChange={e => setMonth(e.target.value)}
            style={styles.monthInput}
          />
        </div>

        {loading ? (
          <div style={styles.loading}>Data load ho raha hai...</div>
        ) : (
          <div style={styles.body}>
            {/* Summary cards */}
            <div style={styles.statsRow}>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Kul Kamai</div>
                <div style={{ ...styles.statValue, color: "#00e5ff" }}>Rs. {grandTotal.toLocaleString()}</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Roz Ki Avg</div>
                <div style={{ ...styles.statValue, color: "#69f0ae" }}>Rs. {avgPerDay.toLocaleString()}</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Total Records</div>
                <div style={{ ...styles.statValue, color: "#ffd740" }}>{sales.length}</div>
              </div>
            </div>

            {/* Item wise breakdown */}
            <div style={styles.sectionTitle}>Cheez ke hisaab se:</div>
            {SHOP_ITEMS.map(item => {
              const total = itemTotals[item.id] || 0;
              if (!total) return null;
              const pct = grandTotal > 0 ? Math.round((total / grandTotal) * 100) : 0;
              return (
                <div key={item.id} style={styles.itemRow}>
                  <span style={styles.itemEmoji}>{item.emoji}</span>
                  <div style={styles.itemName}>{item.name}</div>
                  <div style={styles.barWrap}>
                    <div style={{ ...styles.bar, width: `${pct}%`, background: item.color }} />
                  </div>
                  <div style={{ ...styles.itemAmt, color: item.color }}>
                    Rs. {total.toLocaleString()}
                  </div>
                  <div style={styles.itemPct}>{pct}%</div>
                </div>
              );
            })}

            {/* Day wise */}
            {Object.keys(dayTotals).length > 0 && (
              <>
                <div style={{ ...styles.sectionTitle, marginTop: "1.5rem" }}>Roz ka hisaab:</div>
                <div style={styles.dayGrid}>
                  {Object.entries(dayTotals)
                    .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
                    .map(([day, total]) => (
                      <div key={day} style={styles.dayCard}>
                        <div style={styles.dayNum}>{parseInt(day)}</div>
                        <div style={styles.dayAmt}>Rs. {total.toLocaleString()}</div>
                      </div>
                    ))}
                </div>
              </>
            )}

            {!sales.length && (
              <div style={styles.empty}>Is mahine ka koi data nahi mila.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.75)", display: "flex",
    alignItems: "center", justifyContent: "center",
    zIndex: 1000, padding: "1rem",
  },
  modal: {
    background: "#1a1a2e", borderRadius: "16px",
    width: "100%", maxWidth: "600px", maxHeight: "90vh",
    overflowY: "auto", border: "1px solid #333",
  },
  header: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "1.25rem", borderBottom: "1px solid #2a2a3e", position: "sticky", top: 0,
    background: "#1a1a2e", zIndex: 10,
  },
  title: { fontSize: "1.1rem", fontWeight: "700", color: "#fff" },
  subtitle: { fontSize: "0.8rem", color: "#888", marginTop: "2px" },
  closeBtn: {
    background: "none", border: "none",
    color: "#888", fontSize: "1.2rem", cursor: "pointer",
    padding: "4px 8px",
  },
  controls: { padding: "1rem 1.25rem 0", display: "flex", alignItems: "center", gap: "10px" },
  label: { fontSize: "0.85rem", color: "#aaa" },
  monthInput: {
    background: "#12122a", border: "1px solid #333",
    borderRadius: "8px", color: "#fff", padding: "0.5rem 0.75rem",
    fontSize: "0.9rem",
  },
  loading: { textAlign: "center", color: "#666", padding: "3rem" },
  body: { padding: "1rem 1.25rem 1.25rem" },
  statsRow: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "1.5rem" },
  statCard: { background: "#12122a", borderRadius: "10px", padding: "1rem", textAlign: "center" },
  statLabel: { fontSize: "0.75rem", color: "#888", marginBottom: "6px" },
  statValue: { fontSize: "1.1rem", fontWeight: "700" },
  sectionTitle: { fontSize: "0.85rem", color: "#888", fontWeight: "600", marginBottom: "0.75rem" },
  itemRow: {
    display: "flex", alignItems: "center", gap: "8px",
    marginBottom: "8px",
  },
  itemEmoji: { fontSize: "1.2rem", width: "24px" },
  itemName: { fontSize: "0.8rem", color: "#ccc", width: "80px", flexShrink: 0 },
  barWrap: {
    flex: 1, height: "6px", background: "#2a2a3e",
    borderRadius: "4px", overflow: "hidden",
  },
  bar: { height: "100%", borderRadius: "4px", transition: "width 0.5s" },
  itemAmt: { fontSize: "0.82rem", fontWeight: "700", textAlign: "right", minWidth: "90px" },
  itemPct: { fontSize: "0.75rem", color: "#666", width: "32px", textAlign: "right" },
  dayGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(75px, 1fr))",
    gap: "8px",
  },
  dayCard: {
    background: "#12122a", borderRadius: "8px",
    padding: "0.6rem", textAlign: "center",
    border: "1px solid #222",
  },
  dayNum: { fontSize: "1.1rem", fontWeight: "700", color: "#fff" },
  dayAmt: { fontSize: "0.65rem", color: "#888", marginTop: "2px" },
  empty: { textAlign: "center", color: "#666", padding: "2rem", fontSize: "0.9rem" },
};
