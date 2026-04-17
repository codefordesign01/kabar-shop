import { db } from "./config";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  doc,
  deleteDoc,
  onSnapshot
} from "firebase/firestore";

// ITEMS ki list jo dukan mein hain
export const SHOP_ITEMS = [
  { id: "plastic", name: "Plastik", emoji: "🛍️", color: "#4FC3F7" },
  { id: "loha", name: "Loha", emoji: "🔩", color: "#90A4AE" },
  { id: "peetal", name: "Peetal", emoji: "✨", color: "#FFD54F" },
  { id: "silver", name: "Silver", emoji: "🥈", color: "#B0BEC5" },
  { id: "botal", name: "Khali Botal", emoji: "🍶", color: "#80DEEA" },
  { id: "roti", name: "Rotiyaan", emoji: "🫓", color: "#FFCC80" },
  { id: "hard_plastic", name: "Hard Plastik", emoji: "📦", color: "#CE93D8" },
  { id: "lalan", name: "Lalan", emoji: "🌿", color: "#A5D6A7" },
  { id: "wall", name: "Wall / Deewar", emoji: "🧱", color: "#FFAB91" },
  { id: "radi", name: "Radi", emoji: "🪛", color: "#F48FB1" },
  { id: "kaghaz", name: "Kaghaz", emoji: "📄", color: "#E6EE9C" },
];

// Naya sale record add karo
export const addSaleRecord = async (itemId, amount, note = "") => {
  const now = new Date();
  const record = {
    itemId,
    amount: Number(amount),
    note,
    timestamp: Timestamp.fromDate(now),
    date: now.toISOString().split("T")[0], // YYYY-MM-DD
    time: now.toLocaleTimeString("ur-PK"),
    month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
    year: now.getFullYear(),
  };
  const docRef = await addDoc(collection(db, "sales"), record);
  return { id: docRef.id, ...record };
};

// Aaj ki sales lo
export const getTodaySales = async () => {
  const today = new Date().toISOString().split("T")[0];
  const q = query(
    collection(db, "sales"),
    where("date", "==", today),
    orderBy("timestamp", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// Is month ki sales lo
export const getMonthSales = async (month = null) => {
  const now = new Date();
  const targetMonth = month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const q = query(
    collection(db, "sales"),
    where("month", "==", targetMonth),
    orderBy("timestamp", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// Real-time aaj ki sales suno
export const subscribeToTodaySales = (callback) => {
  const today = new Date().toISOString().split("T")[0];
  const q = query(
    collection(db, "sales"),
    where("date", "==", today),
    orderBy("timestamp", "desc")
  );
  return onSnapshot(q, (snap) => {
    const sales = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(sales);
  });
};

// Sale delete karo
export const deleteSaleRecord = async (id) => {
  await deleteDoc(doc(db, "sales", id));
};

// Helper: Item name by ID
export const getItemName = (id) => {
  return SHOP_ITEMS.find(i => i.id === id)?.name || id;
};
