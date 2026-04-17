import { useState, useEffect } from "react";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [show, setShow] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const standalone = window.navigator.standalone;
    setIsIOS(ios && !standalone);

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShow(true);
    });
    window.addEventListener("appinstalled", () => setShow(false));
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setShow(false);
    setDeferredPrompt(null);
  };

  if (isIOS && !showIOSGuide) {
    return (
      <button style={styles.iosBadge} onClick={() => setShowIOSGuide(true)}>
        📲 Mobile par Install karo
      </button>
    );
  }

  if (showIOSGuide) {
    return (
      <div style={styles.iosGuide}>
        <button style={styles.closeX} onClick={() => setShowIOSGuide(false)}>✕</button>
        <div style={styles.iosTitle}>iPhone par Install karo</div>
        <div style={styles.iosStep}>1️⃣ Safari mein neeche Share button dabao</div>
        <div style={styles.iosStep}>2️⃣ "Add to Home Screen" chunno</div>
        <div style={styles.iosStep}>3️⃣ "Add" click karo</div>
        <div style={styles.iosNote}>App icon home screen par aa jayega</div>
      </div>
    );
  }

  if (!show) return null;

  return (
    <div style={styles.banner}>
      <div style={styles.bannerLeft}>
        <span style={styles.bannerEmoji}>♻️</span>
        <div>
          <div style={styles.bannerTitle}>App Install karo</div>
          <div style={styles.bannerSub}>Home screen par icon aayega</div>
        </div>
      </div>
      <div style={styles.bannerBtns}>
        <button style={styles.dismissBtn} onClick={() => setShow(false)}>Baad mein</button>
        <button style={styles.installBtn} onClick={handleInstall}>Install</button>
      </div>
    </div>
  );
}

const styles = {
  banner: {
    position: "fixed", bottom: 0, left: 0, right: 0,
    background: "#1a1a3e", borderTop: "1px solid #333",
    padding: "0.85rem 1.25rem",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    zIndex: 2000, gap: "10px",
  },
  bannerLeft: { display: "flex", alignItems: "center", gap: "10px" },
  bannerEmoji: { fontSize: "2rem" },
  bannerTitle: { fontSize: "0.9rem", fontWeight: "700", color: "#fff" },
  bannerSub: { fontSize: "0.75rem", color: "#888" },
  bannerBtns: { display: "flex", gap: "8px" },
  dismissBtn: {
    background: "none", border: "1px solid #333",
    borderRadius: "8px", color: "#888",
    padding: "0.5rem 0.8rem", fontSize: "0.82rem", cursor: "pointer",
  },
  installBtn: {
    background: "linear-gradient(135deg, #00b894, #00cec9)",
    border: "none", borderRadius: "8px",
    color: "#000", padding: "0.5rem 1rem",
    fontSize: "0.85rem", fontWeight: "700", cursor: "pointer",
  },
  iosBadge: {
    position: "fixed", bottom: "5rem", right: "1rem",
    background: "#1a1a3e", border: "1px solid #333",
    borderRadius: "20px", color: "#00e5ff",
    padding: "0.5rem 1rem", fontSize: "0.82rem",
    cursor: "pointer", zIndex: 500,
  },
  iosGuide: {
    position: "fixed", bottom: 0, left: 0, right: 0,
    background: "#1a1a2e", borderTop: "1px solid #333",
    borderRadius: "20px 20px 0 0",
    padding: "1.5rem 1.5rem 2.5rem",
    zIndex: 2000,
  },
  closeX: {
    position: "absolute", top: "1rem", right: "1rem",
    background: "none", border: "none", color: "#888",
    fontSize: "1.1rem", cursor: "pointer",
  },
  iosTitle: { fontSize: "1rem", fontWeight: "700", color: "#fff", marginBottom: "1rem" },
  iosStep: { fontSize: "0.9rem", color: "#ccc", marginBottom: "0.65rem" },
  iosNote: { fontSize: "0.82rem", color: "#00b894", marginTop: "1rem" },
};
