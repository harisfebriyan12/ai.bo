
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { SupabaseClient } from "./supabase-client";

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

if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    if (process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST) {
        try {
            connectAuthEmulator(auth, `http://${process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST}`, { disableWarnings: true });
        } catch (e) {
            console.error("Auth emulator connection failed.", e);
        }
    }
}

// User data operations using Supabase
export const setUserData = async (firebaseUid: string, data: {
    email?: string
    fullName?: string
    photoDataUrl?: string
    birthDate?: Date
}, isNewUser: boolean = false) => {
    const userData: any = {};
    
    if (data.email) userData.email = data.email;
    if (data.fullName) userData.full_name = data.fullName;
    if (data.photoDataUrl) userData.photo_data_url = data.photoDataUrl;
    if (data.birthDate) userData.birth_date = data.birthDate.toISOString().split('T')[0];
    
    return await SupabaseClient.createOrUpdateUser(firebaseUid, userData);
};

export const getUserData = async (firebaseUid: string) => {
    const user = await SupabaseClient.getUserByFirebaseUid(firebaseUid);
    if (user) {
        return {
            fullName: user.full_name,
            email: user.email,
            photoDataUrl: user.photo_data_url,
            birthDate: user.birth_date ? new Date(user.birth_date) : null,
            createdAt: { toDate: () => new Date(user.created_at) }
        };
    }
    return null;
};

export const getAllUserChats = async (firebaseUid: string) => {
    return await SupabaseClient.getAllUserChats(firebaseUid);
};

export { app, auth };
