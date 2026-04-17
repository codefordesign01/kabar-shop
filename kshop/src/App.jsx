import { useState, useEffect } from "react";
import { SHOP_ITEMS, subscribeToTodaySales } from "./firebase/sales";
import AddSaleModal from "./components/AddSaleModal";
import DailySalesList from "./components/DailySalesList";
import MonthlyView from "./components/MonthlyView";
import InstallPrompt from "./components/InstallPrompt";
import "./App.css";

export default function App() {
  const [todaySales, setTodaySales] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeTab, setActiveTab] = useState("items");
  const [showMonthly, setShowMonthly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const unsub = subscribeToTodaySales((sales) => {
      setTodaySales(sales);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const showNotif = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddSuccess = (record) => {
    showNotif(`✅ Rs. ${Number(record.amount).toLocaleString()} add ho gaya!`);
  };

  const handleDelete = (id) => {
    setTodaySales(prev => prev.filter(s => s.id !== id));
    showNotif("🗑 Record delete ho gaya", "warn");
  };

  const itemDayTotals = {};
  todaySales.forEach(s => {
    itemDayTotals[s.itemId] = (itemDayTotals[s.itemId] || 0) + Number(s.amount);
  });

  const grandTotal = todaySales.reduce((sum, s) => sum + Number(s.amount), 0);
  const today = new Date().toLocaleDateString("en-PK", {
    weekday: "long", day: "numeric", month: "long"
  });

  return (
    <div style={styles.root}>
      {/* Top Bar */}
      <div style={styles.topBar}>
        <div>
          <div style={styles.shopTitle}>♻️ Kabar Ki Dukan</div>
          <div style={styles.dateLabel}>{today}</div>
        </div>
        <button style={styles.monthBtn} onClick={() => setShowMonthly(true)}>
          📅 Mahana
        </button>
      </div>

      {/* Total Banner */}
      <div style={styles.totalBanner}>
        <div style={styles.totalLabel}>Aaj ki Kul Kamai</div>
        <div style={styles.totalAmount}>Rs. {grandTotal.toLocaleString()}</div>
        <div style={styles.totalSub}>
          {todaySales.length} records • {Object.keys(itemDayTotals).length} items
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {[
          { key: "items", icon: "🗂", label: "Items" },
          { key: "daily", icon: "📋", label: "Aaj ki List" },
          { key: "report", icon: "📊", label: "Item Report" },
        ].map(tab => (
          <button
            key={tab.key}
            style={{ ...styles.tab, ...(activeTab === tab.key ? styles.activeTab : {}) }}
            onClick={() => setActiveTab(tab.key)}
          >
            <span style={styles.tabIcon}>{tab.icon}</span>
            <span style={styles.tabText}>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ITEMS GRID */}
      {activeTab === "items" && (
        <div style={styles.grid}>
          {SHOP_ITEMS.map(item => {
            const dayTotal = itemDayTotals[item.id] || 0;
            return (
              <div key={item.id} style={{
                ...styles.itemCard,
                borderColor: dayTotal > 0 ? item.color : "#2a2a3e",
                boxShadow: dayTotal > 0 ? `0 0 10px ${item.color}22` : "none",
              }}>
                <div style={styles.cardEmoji}>{item.emoji}</div>
                <div style={styles.cardName}>{item.name}</div>
                {dayTotal > 0
                  ? <div style={{ ...styles.cardTotal, color: item.color }}>Rs. {dayTotal.toLocaleString()}</div>
                  : <div style={styles.cardEmpty}>—</div>
                }
                <button
                  style={{ ...styles.addBtn, background: item.color }}
                  onClick={() => setSelectedItem(item)}
                >+ Add</button>
              </div>
            );
          })}
        </div>
      )}

      {/* DAILY LIST */}
      {activeTab === "daily" && (
        <div style={styles.tabContent}>
          {loading
            ? <div style={styles.loading}>Load ho raha hai...</div>
            : <DailySalesList sales={todaySales} onDelete={handleDelete} />
          }
        </div>
      )}

      {/* ITEM REPORT */}
      {activeTab === "report" && (
        <ItemReport sales={todaySales} grandTotal={grandTotal} />
      )}

      {/* Modals */}
      {selectedItem && (
        <AddSaleModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onSuccess={handleAddSuccess}
        />
      )}
      {showMonthly && <MonthlyView onClose={() => setShowMonthly(false)} />}

      {/* PWA Install */}
      <InstallPrompt />

      {/* Toast */}
      {notification && (
        <div style={{
          ...styles.toast,
          background: notification.type === "warn" ? "#2a1a00" : "#0a2a1a",
          borderColor: notification.type === "warn" ? "#ff9800" : "#00e676",
          color: notification.type === "warn" ? "#ffcc02" : "#00e676",
        }}>{notification.msg}</div>
      )}
    </div>
  );
}

// ---- Item Report Tab ----
function ItemReport({ sales, grandTotal }) {
  const [selected, setSelected] = useState(null);

  const itemStats = SHOP_ITEMS.map(item => {
    const itemSales = sales.filter(s => s.itemId === item.id);
    const total = itemSales.reduce((sum, s) => sum + Number(s.amount), 0);
    return { ...item, itemSales, total, count: itemSales.length };
  }).sort((a, b) => b.total - a.total);

  const active = selected ? itemStats.find(i => i.id === selected) : null;

  if (active) {
    return (
      <div style={styles.tabContent}>
        <button style={styles.backBtn} onClick={() => setSelected(null)}>← Wapis</button>
        <div style={{ ...styles.detailCard, borderColor: active.color }}>
          <span style={{ fontSize: "2.8rem" }}>{active.emoji}</span>
          <div>
            <div style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>{active.name}</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: active.color }}>
              Rs. {active.total.toLocaleString()}
            </div>
            <div style={{ fontSize: "0.75rem", color: "#888" }}>
              {active.count} record • Avg Rs. {active.count > 0 ? Math.round(active.total / active.count).toLocaleString() : 0}
            </div>
          </div>
        </div>

        {active.itemSales.length === 0
          ? <div style={styles.empty}>Aaj koi sale nahi.</div>
          : <>
              <div style={styles.sectionLabel}>⏱ Aaj ka timeline</div>
              {active.itemSales.map(sale => (
                <div key={sale.id} style={styles.timeRow}>
                  <div style={{ ...styles.dot, background: active.color }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.88rem", color: "#ccc", fontWeight: 500 }}>{sale.time}</div>
                    {sale.note && <div style={{ fontSize: "0.72rem", color: "#888" }}>📝 {sale.note}</div>}
                  </div>
                  <div style={{ color: active.color, fontWeight: 700 }}>
                    Rs. {Number(sale.amount).toLocaleString()}
                  </div>
                </div>
              ))}
              <div style={styles.totalRow}>
                Kul: <strong style={{ color: active.color }}>Rs. {active.total.toLocaleString()}</strong>
              </div>
            </>
        }
      </div>
    );
  }

  return (
    <div style={styles.tabContent}>
      <div style={styles.grandBar}>
        <span style={{ fontSize: "0.85rem", color: "#888" }}>Aaj ka Total</span>
        <span style={{ fontSize: "1.2rem", fontWeight: 800, color: "#00e5ff" }}>
          Rs. {grandTotal.toLocaleString()}
        </span>
      </div>
      {itemStats.map(item => {
        const pct = grandTotal > 0 ? Math.round((item.total / grandTotal) * 100) : 0;
        return (
          <div
            key={item.id}
            style={{
              ...styles.reportRow,
              opacity: item.total === 0 ? 0.35 : 1,
              borderLeftColor: item.color,
              cursor: item.total > 0 ? "pointer" : "default",
            }}
            onClick={() => item.total > 0 && setSelected(item.id)}
          >
            <span style={{ fontSize: "1.5rem" }}>{item.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "#fff" }}>{item.name}</div>
              <div style={{ fontSize: "0.7rem", color: "#666", marginTop: "2px" }}>
                {item.count > 0 ? `${item.count} baar` : "aaj nahi"}
              </div>
              {item.total > 0 && (
                <div style={{ height: "4px", background: "#2a2a3e", borderRadius: "2px", marginTop: "5px" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: item.color, borderRadius: "2px" }} />
                </div>
              )}
            </div>
            {item.total > 0 && (
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "0.9rem", fontWeight: 700, color: item.color }}>
                  Rs. {item.total.toLocaleString()}
                </div>
                <div style={{ fontSize: "0.68rem", color: "#555" }}>{pct}% ›</div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh", background: "#0d0d1a",
    color: "#fff", fontFamily: "'Segoe UI', sans-serif",
    paddingBottom: "5rem",
  },
  topBar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0.85rem 1rem",
    background: "#12122a", borderBottom: "1px solid #1e1e3a",
    position: "sticky", top: 0, zIndex: 50,
  },
  shopTitle: { fontSize: "1.1rem", fontWeight: 800, color: "#fff" },
  dateLabel: { fontSize: "0.7rem", color: "#888", marginTop: "2px" },
  monthBtn: {
    background: "#1a1a3e", border: "1px solid #333",
    borderRadius: "10px", color: "#aaa",
    padding: "0.45rem 0.8rem", fontSize: "0.8rem", cursor: "pointer",
  },
  totalBanner: {
    margin: "0.8rem 1rem",
    background: "linear-gradient(135deg, #0a2a1a, #0a1a2a)",
    border: "1px solid #1a4a2a", borderRadius: "14px",
    padding: "1rem", textAlign: "center",
  },
  totalLabel: { fontSize: "0.75rem", color: "#888" },
  totalAmount: { fontSize: "1.9rem", fontWeight: 800, color: "#00e5ff", margin: "4px 0" },
  totalSub: { fontSize: "0.7rem", color: "#555" },
  tabs: {
    display: "flex",
    margin: "0 1rem 0.8rem",
    background: "#12122a", borderRadius: "10px",
    border: "1px solid #2a2a3e", overflow: "hidden",
  },
  tab: {
    flex: 1, padding: "0.55rem 0.2rem",
    background: "none", border: "none", color: "#666",
    cursor: "pointer", display: "flex",
    flexDirection: "column", alignItems: "center", gap: "2px",
  },
  activeTab: { background: "#1e1e3e", color: "#fff" },
  tabIcon: { fontSize: "1.1rem" },
  tabText: { fontSize: "0.65rem", fontWeight: 500 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
    gap: "8px", padding: "0 1rem",
  },
  itemCard: {
    background: "#12122a", borderRadius: "12px",
    border: "2px solid", padding: "0.9rem 0.65rem",
    textAlign: "center", display: "flex",
    flexDirection: "column", alignItems: "center", gap: "4px",
    transition: "all 0.3s",
  },
  cardEmoji: { fontSize: "1.9rem" },
  cardName: { fontSize: "0.78rem", fontWeight: 600, color: "#ddd" },
  cardTotal: { fontSize: "0.82rem", fontWeight: 700 },
  cardEmpty: { fontSize: "0.65rem", color: "#333" },
  addBtn: {
    marginTop: "4px", padding: "0.42rem 0",
    border: "none", borderRadius: "8px",
    color: "#000", fontWeight: 700,
    fontSize: "0.8rem", cursor: "pointer", width: "100%",
  },
  tabContent: { padding: "0 1rem" },
  loading: { textAlign: "center", color: "#666", padding: "3rem" },
  toast: {
    position: "fixed", bottom: "1.2rem", left: "50%",
    transform: "translateX(-50%)",
    padding: "0.65rem 1.2rem", borderRadius: "12px",
    border: "1px solid", fontSize: "0.85rem",
    fontWeight: 600, zIndex: 2000, whiteSpace: "nowrap",
  },
  grandBar: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    background: "#0a1628", border: "1px solid #1a3a5c",
    borderRadius: "12px", padding: "0.75rem 1rem", marginBottom: "0.8rem",
  },
  reportRow: {
    display: "flex", alignItems: "center", gap: "10px",
    background: "#12122a", borderLeft: "3px solid",
    borderRadius: "10px", padding: "0.75rem",
    marginBottom: "7px",
  },
  backBtn: {
    background: "#12122a", border: "1px solid #333",
    borderRadius: "8px", color: "#aaa",
    padding: "0.45rem 0.8rem", fontSize: "0.8rem",
    cursor: "pointer", marginBottom: "0.85rem",
  },
  detailCard: {
    display: "flex", gap: "14px", alignItems: "center",
    background: "#12122a", borderRadius: "14px",
    border: "2px solid", padding: "1rem",
    marginBottom: "1rem",
  },
  sectionLabel: { fontSize: "0.78rem", color: "#888", fontWeight: 600, marginBottom: "0.55rem" },
  timeRow: {
    display: "flex", alignItems: "center", gap: "10px",
    background: "#12122a", borderRadius: "10px",
    padding: "0.7rem", marginBottom: "7px",
  },
  dot: { width: "9px", height: "9px", borderRadius: "50%", flexShrink: 0 },
  totalRow: {
    textAlign: "right", padding: "0.6rem 0.5rem 0",
    borderTop: "1px solid #2a2a3e", fontSize: "0.88rem", color: "#aaa",
  },
  empty: { textAlign: "center", color: "#555", padding: "2.5rem", fontSize: "0.88rem" },
};
