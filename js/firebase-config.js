// إعدادات وتهيئة Firebase لنظام متابعة استلام ملفات الطلاب بجامعة اللوتس
// تصميم: بولس سمير © 2026

const firebaseConfig = {
  apiKey: "AIzaSyDwtS1DaHeGtBx9VULW9JoIqLJk8SvfXLM",
  authDomain: "emailreset-921d7.firebaseapp.com",
  databaseURL: "https://emailreset-921d7-default-rtdb.firebaseio.com",
  projectId: "emailreset-921d7",
  storageBucket: "emailreset-921d7.firebasestorage.app",
  messagingSenderId: "136829653902",
  appId: "1:136829653902:web:bf411d877e180da69d4adf"
};

// تهيئة تطبيق Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.database();

// تمكين المزامنة وحفظ البيانات محلياً (Offline Persistence) إذا كانت مدعومة
try {
  // للريل تايم داتابيس
  // db.setPersistenceEnabled(true);
} catch (e) {
  console.log("Persistence note:", e);
}
