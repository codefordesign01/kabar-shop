import { useState } from "react";
import { addSaleRecord } from "../firebase/sales";

export default function AddSaleModal({ item, onClose, onSuccess }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      setError("Sahi raqam likho (0 se zyada)");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const record = await addSaleRecord(item.id, amount, note);
      onSuccess(record);
      onClose();
    } catch (e) {
      setError("Error: " + e.message);
    }
    setLoading(false);
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <span style={styles.emoji}>{item.emoji}</span>
          <div>
            <div style={styles.title}>{item.name}</div>
            <div style={styles.subtitle}>Naya kharid record add karo</div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.body}>
          <label style={styles.label}>Raqam (PKR)</label>
          <input
            style={styles.input}
            type="number"
            placeholder="Jaise: 500"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            autoFocus
            min="1"
          />

          <label style={styles.label}>Note (ikhtiyari)</label>
          <input
            style={styles.input}
            type="text"
            placeholder="Jaise: 2 bori, kisi ka naam..."
            value={note}
            onChange={e => setNote(e.target.value)}
          />

          {error && <div style={styles.error}>{error}</div>}
        </div>

        <div style={styles.footer}>
          <button style={styles.cancelBtn} onClick={onClose}>Baaz Aao</button>
          <button
            style={{ ...styles.addBtn, opacity: loading ? 0.7 : 1 }}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Save ho raha hai..." : "✅ Add Karo"}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.6)", display: "flex",
    alignItems: "center", justifyContent: "center",
    zIndex: 1000, padding: "1rem",
  },
  modal: {
    background: "#1a1a2e", borderRadius: "16px",
    width: "100%", maxWidth: "420px",
    border: "1px solid #333",
    boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
  },
  header: {
    display: "flex", alignItems: "center", gap: "12px",
    padding: "1.25rem 1.25rem 1rem",
    borderBottom: "1px solid #2a2a3e",
  },
  emoji: { fontSize: "2.2rem" },
  title: { fontSize: "1.1rem", fontWeight: "700", color: "#fff" },
  subtitle: { fontSize: "0.8rem", color: "#888", marginTop: "2px" },
  closeBtn: {
    marginLeft: "auto", background: "none", border: "none",
    color: "#888", fontSize: "1.2rem", cursor: "pointer",
    padding: "4px 8px", borderRadius: "6px",
  },
  body: { padding: "1.25rem" },
  label: {
    display: "block", fontSize: "0.82rem",
    color: "#aaa", marginBottom: "6px", fontWeight: "500",
  },
  input: {
    width: "100%", padding: "0.75rem 1rem",
    background: "#12122a", border: "1px solid #333",
    borderRadius: "10px", color: "#fff", fontSize: "1rem",
    marginBottom: "1rem", boxSizing: "border-box",
    outline: "none",
  },
  error: {
    color: "#ff6b6b", fontSize: "0.85rem",
    background: "#2a1515", padding: "0.6rem 1rem",
    borderRadius: "8px", marginTop: "0.5rem",
  },
  footer: {
    display: "flex", gap: "10px",
    padding: "1rem 1.25rem 1.25rem",
    borderTop: "1px solid #2a2a3e",
  },
  cancelBtn: {
    flex: 1, padding: "0.75rem",
    background: "#2a2a3e", border: "none",
    borderRadius: "10px", color: "#aaa",
    fontSize: "0.95rem", cursor: "pointer",
  },
  addBtn: {
    flex: 2, padding: "0.75rem",
    background: "linear-gradient(135deg, #00b894, #00cec9)",
    border: "none", borderRadius: "10px",
    color: "#fff", fontSize: "0.95rem",
    fontWeight: "700", cursor: "pointer",
  },
};
