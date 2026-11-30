import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore'; 
import 'firebase/compat/auth';    
import 'firebase/compat/storage';  

const firebaseConfig = {
  apiKey: "AIzaSyBjXpiR_AN7hFZd8YfWTSvXh3IZMTu6qMM",
  authDomain: "examen-componentes-react.firebaseapp.com",
  projectId: "examen-componentes-react",
  storageBucket: "examen-componentes-react.firebasestorage.app",
  messagingSenderId: "1028496817827",
  appId: "1:1028496817827:web:7c568ff8e2ce4b78638916"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const db = firebase.firestore();
export const auth = firebase.auth();
export const storage = firebase.storage();

export default firebase;