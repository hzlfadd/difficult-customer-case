/* Konfigurasi proyek Firebase untuk aplikasi pantau pengajar.
   Isi dengan "firebaseConfig" dari Firebase Console → Project settings → Your apps → Web app.
   Proyek: dcc-pantau. Kosongkan lagi (window.DCC_FB = null) untuk menghentikan pengiriman aktivitas.
   Nilai ini memang dipakai di browser dan aman dipublikasikan; keamanan data diatur oleh Firestore Rules (lihat dcc-pantau/firestore.rules). */
window.DCC_FB = {
  apiKey: "AIzaSyCukBr5PXYZQ56j7i8NzOqTlYcm-TqyoA8",
  authDomain: "dcc-pantau.firebaseapp.com",
  projectId: "dcc-pantau",
  storageBucket: "dcc-pantau.firebasestorage.app",
  messagingSenderId: "251438526288",
  appId: "1:251438526288:web:975b63fead1bf985e94655"
};
