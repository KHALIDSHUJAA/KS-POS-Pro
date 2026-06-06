# KS POS Pro 🛒

نظام نقطة بيع احترافي مبني بـ Electron + React 19 + SQLite

---

## 🚀 تشغيل المشروع

### 1. تثبيت المكتبات
```bash
npm install
```

### 2. تشغيل وضع التطوير
```bash
npm run dev
```

### 3. بناء الـ .exe
```bash
npm run build
```

---

## 🔑 بيانات الدخول الافتراضية

| الحقل          | القيمة    |
|----------------|-----------|
| اسم المستخدم   | admin     |
| كلمة المرور    | admin123  |

---

## 📁 هيكل المشروع

```
ks-pos-pro/
├── electron/              ← الـ Backend (Node.js)
│   ├── main.js            ← نقطة الدخول الرئيسية
│   ├── preload.js         ← IPC Bridge (الجسر)
│   └── database/
│       ├── db.js          ← تهيئة SQLite + Seed
│       └── handlers/      ← منطق الأعمال لكل قسم
│           ├── auth.js
│           ├── products.js
│           ├── customers.js  ← يشمل: suppliers, reports, settings, backup
│           └── invoices.js
│
└── src/                   ← الـ Frontend (React)
    ├── App.jsx            ← الـ Router
    ├── index.css          ← الأنماط العامة
    ├── store/
    │   ├── authStore.js   ← حالة المستخدم
    │   └── cartStore.js   ← حالة سلة المشتريات
    └── pages/
        ├── Login/         ← شاشة الدخول
        ├── POS/           ← شاشة البيع الرئيسية
        │   ├── POSScreen.jsx
        │   ├── PaymentModal.jsx
        │   └── SuspendedModal.jsx
        ├── Products/      ← إدارة المنتجات
        ├── Customers/     ← إدارة العملاء
        ├── Reports/       ← التقارير
        └── Settings/      ← الإعدادات
```

---

## ⚠️ ملاحظات مهمة

- قاعدة البيانات تُنشأ تلقائياً في:
  - **وضع التطوير**: جذر المشروع `ks_pos_pro.db`
  - **بعد البناء**: `%APPDATA%/ks-pos-pro/ks_pos_pro.db`

- الصفحات التالية جاهزة بالكامل:
  - ✅ تسجيل الدخول
  - ✅ شاشة البيع (POS)
  - ✅ نافذة الدفع
  - ✅ الفواتير المعلقة
  
  - ✅ المنتجات
  - ✅ العملاء
  - ✅ التقارير
  - ✅ الإعدادات

---

## 🛠️ المكتبات المستخدمة

| المكتبة            | الغرض                    |
|--------------------|--------------------------|
| better-sqlite3     | قاعدة البيانات المحلية   |
| bcryptjs           | تشفير كلمات المرور       |
| zustand            | إدارة الحالة             |
| react-router-dom   | التنقل بين الصفحات       |
| react-hot-toast    | رسائل الإشعارات          |
| tailwindcss        | الأنماط                  |
| lucide-react       | الأيقونات                |
| xlsx               | استيراد/تصدير Excel      |

---

**تطوير: خالد — KS POS Pro v1.0**
