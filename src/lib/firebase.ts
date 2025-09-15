
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, doc, setDoc, serverTimestamp, getDoc, DocumentData, collection, getDocs, orderBy, query } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { Message } from "./types";

const firebaseConfig = {
  apiKey: "AIzaSyAduOO_NDcYHBGCx6miU4viAbF63rNUESg",
  authDomain: "chattyauth-smzg8.firebaseapp.com",
  databaseURL: "https://chattyauth-smzg8-default-rtdb.firebaseio.com",
  projectId: "chattyauth-smzg8",
  storageBucket: "chattyauth-smzg8.firebasestorage.app",
  messagingSenderId: "593278614897",
  appId: "1:593278614897:web:b97a9fbce7f6a919ad8ad0"
};


function initializeFirebaseApp(): FirebaseApp {
    if (getApps().length) {
        return getApp();
    }
    return initializeApp(firebaseConfig);
}

const app = initializeFirebaseApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    // Emulator connection logic can remain for auth purposes
    if (process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST) {
        try {
            connectAuthEmulator(auth, `http://${process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST}`, { disableWarnings: true });
        } catch (e) {
            console.error("Auth emulator connection failed.", e);
        }
    }
    if (process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST) {
        const [host, port] = process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST.split(':');
        try {
            connectFirestoreEmulator(db, host, parseInt(port));
        } catch(e) {
            console.error("Firestore emulator connection failed.", e);
        }
    }
    if (process.env.NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST) {
        const [host, port] = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST.split(':');
        try {
            connectStorageEmulator(storage, host, parseInt(port));
        } catch (e) {
            console.error("Storage emulator connection failed.", e);
        }
    }
}

const removeUndefined = (obj: DocumentData): DocumentData => {
    const newObj: DocumentData = {};
    Object.keys(obj).forEach(key => {
        if (obj[key] !== undefined) {
            newObj[key] = obj[key];
        }
    });
    return newObj;
}

export const setUserData = async (uid: string, data: object, isNewUser: boolean = false) => {
    const userRef = doc(db, 'users', uid);
    const cleanData = removeUndefined(data);
    
    const dataToSet: DocumentData = {
        ...cleanData,
    };

    if (isNewUser) {
        dataToSet.createdAt = serverTimestamp();
    }

    return await setDoc(userRef, dataToSet, { merge: !isNewUser });
};

export const getUserData = async (uid: string): Promise<DocumentData | null> => {
    const userRef = doc(db, 'users', uid);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
        return docSnap.data();
    }
    return null;
}

export const getAllUserChats = async (uid: string): Promise<Record<string, Message[]>> => {
    const chatsRef = collection(db, `users/${uid}/chats`);
    const chatsSnapshot = await getDocs(chatsRef);
    const allChats: Record<string, Message[]> = {};

    for (const chatDoc of chatsSnapshot.docs) {
        const chatId = chatDoc.id;
        const messagesRef = collection(db, `users/${uid}/chats/${chatId}/messages`);
        const messagesQuery = query(messagesRef, orderBy('createdAt', 'asc'));
        const messagesSnapshot = await getDocs(messagesQuery);
        
        const messages = messagesSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt.toDate(),
            } as Message;
        });

        allChats[chatId] = messages;
    }

    return allChats;
};


export { app, auth, db };
