# ♻️ Kabar Ki Dukan — Setup Guide

## PROJECT FILES STRUCTURE
```
kabar-shop/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx              ← Main app
    ├── App.css              ← Styles
    ├── main.jsx             ← Entry point
    ├── firebase/
    │   ├── config.js        ← Firebase config (APNA KEY YAHAN DALO)
    │   └── sales.js         ← Database functions
    └── components/
        ├── AddSaleModal.jsx ← Sale add karne ka popup
        ├── DailySalesList.jsx ← Aaj ki list
        └── MonthlyView.jsx  ← Mahana report
```

---

## STEP 1: Firebase Setup (5 minutes)

### 1.1 Firebase Account
1. https://firebase.google.com par jao
2. "Go to console" click karo
3. Google account se login karo

### 1.2 Project Banao
1. "Add Project" click karo
2. Name rakho: `kabar-shop`
3. Google Analytics: OFF kar do (zarurat nahi)
4. "Create Project" click karo

### 1.3 Firestore Database
1. Left menu mein "Firestore Database" click karo
2. "Create database" click karo
3. **"Start in test mode"** chunno (important!)
4. Location chunno: `asia-south1` (Pakistan ke qareeb)
5. "Enable" click karo

### 1.4 Web App Add Karo
1. Project settings (gear icon, top left)
2. "Your apps" section mein `</>` (Web) icon click karo
3. App nickname: `kabar-shop-web`
4. "Register app" click karo
5. **CONFIG COPY KARO** - yeh dekhega:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "kabar-shop-xxxxx.firebaseapp.com",
  projectId: "kabar-shop-xxxxx",
  storageBucket: "kabar-shop-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

---

## STEP 2: Config File Update Karo

`src/firebase/config.js` file kholo aur apna config paste karo:

```javascript
const firebaseConfig = {
  apiKey: "APNI KEY YAHAN",        // ← Apna paste karo
  authDomain: "APNA PROJECT...",   // ← Apna paste karo
  projectId: "APNA PROJECT ID",    // ← Apna paste karo
  storageBucket: "APNA...",        // ← Apna paste karo
  messagingSenderId: "APNA...",    // ← Apna paste karo
  appId: "APNA APP ID"             // ← Apna paste karo
};
```

---

## STEP 3: Project Install Karo

Terminal mein yeh commands chalaao:

```bash
# 1. Project folder mein jao
cd kabar-shop

# 2. Packages install karo (sirf pehli baar)
npm install

# 3. App start karo
npm run dev
```

Browser mein khulega: http://localhost:5173

---

## APP FEATURES

### 🗂 Items Screen
- Sari cheezein boxes mein dikhti hain
- Har cheez par aaj ki total sale dikhti hai
- **+ Add** button se popup khulta hai

### ➕ Add Popup
- Raqam dalte hain (Rs. mein)
- Note likhte hain (optional)
- Add karo — foran save ho jata hai Firebase mein

### 📋 Aaj ki List Tab
- Har cheez ka aaj ka total
- Grand total
- Time ke saath poori list
- Delete ka button

### 📅 Mahana Button (Top Right)
- Koi bhi mahina chunno
- Cheez ke hisaab se breakdown
- Roz ka hisaab
- Bar chart mein dikho

---

## FIRESTORE RULES (Production ke liye)

Firestore Console > Rules mein yeh paste karo:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /sales/{document} {
      allow read, write: if true; // Sirf apni dukan ke liye
    }
  }
}
```

---

## ITEM LIST (Edit kar sako)
`src/firebase/sales.js` mein `SHOP_ITEMS` array mein nayi cheez add karo:

```javascript
{ id: "tambe", name: "Tamba", emoji: "🥉", color: "#FF7043" },
```

---

## PROBLEMS?

### Firebase error aaye?
- Config dobara check karo
- Firestore "Test mode" mein hai?

### Data dikha nahi?
- Browser console mein error dekho (F12)
- Internet connection check karo

### npm install fail ho?
- Node.js install hai? (nodejs.org se download karo)
