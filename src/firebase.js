import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

// Web config for the "cashbook-a9327" Firebase project. It is meant to be public:
// the Firestore security rules (firestore.rules) are what keep each person's data private.
const firebaseConfig = {
  apiKey: 'AIzaSyA3krYfqeeVphpLPkvW8NHTY_NPMfMK8rM',
  authDomain: 'cashbook-a9327.firebaseapp.com',
  projectId: 'cashbook-a9327',
  storageBucket: 'cashbook-a9327.firebasestorage.app',
  messagingSenderId: '1076483159231',
  appId: '1:1076483159231:web:debc7b12a6ebfb0523420a',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
// Keeps a copy of the data on the phone: entries can be added offline and sync later.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})
