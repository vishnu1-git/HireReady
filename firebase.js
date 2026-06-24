// Import Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 🔴 Replace with your Firebase config
const firebaseConfig = {
  apiKey: "YOUR_KEY",
  authDomain: "YOUR_DOMAIN",
  projectId: "YOUR_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Keep user logged in
setPersistence(auth, browserLocalPersistence);

// ================= REGISTER =================
window.registerUser = async function () {
  const name = document.getElementById("regName").value;
  const email = document.getElementById("regEmail").value;
  const password = document.getElementById("regPassword").value;

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);

    // Save display name
    await updateProfile(userCredential.user, {
      displayName: name
    });

    alert("Registration successful. Please login.");
    showLogin();

  } catch (error) {
    alert(error.message);
  }
};

// ================= LOGIN =================
window.loginUser = async function () {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    alert(error.message);
  }
};

// ================= PASSWORD RESET =================
window.resetPassword = async function (email) {
  try {
    await sendPasswordResetEmail(auth, email);
    alert("Reset link sent to registered email.");
  } catch (error) {
    alert("Email not registered.");
  }
};

// ================= GOOGLE SIGN IN =================
window.signInWithGoogle = async function () {
  const provider = new GoogleAuthProvider();

  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    alert(error.message);
  }
};

// ================= AUTH STATE =================
onAuthStateChanged(auth, (user) => {
  if (user) {
    document.body.innerHTML = `
      <div style="display:flex;justify-content:center;align-items:center;height:100vh;flex-direction:column;">
        <h1>WELCOME TO HireReady</h1>
        <h2>MR. ${user.displayName || "USER"}</h2>
        <button onclick="logoutUser()" style="margin-top:20px;padding:10px 20px;">Logout</button>
      </div>
    `;
  }
});

// ================= LOGOUT =================
window.logoutUser = async function () {
  await signOut(auth);
  location.reload();
};