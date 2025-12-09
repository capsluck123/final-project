// Firebase configuration and initialization
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyBSQ0PZoWG2BrFN-jwTeD1JxrUUgChCjfY",
  authDomain: "bookingsystem-148dc.firebaseapp.com",
  databaseURL: "https://bookingsystem-148dc-default-rtdb.firebaseio.com",
  projectId: "bookingsystem-148dc",
  storageBucket: "bookingsystem-148dc.firebasestorage.app",
  messagingSenderId: "1086270458359",
  appId: "1:1086270458359:web:607890ef314e85364dc6f2"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

export { auth, database };
