"use client";
import { auth, db } from "@/firebase/firebase.config";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // check with the user state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      await currentUser?.reload();
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // email password login
  // const login = async function (email, password) {
  //   const userCredential = await signInWithEmailAndPassword(
  //     auth,
  //     email,
  //     password,
  //   );
  //   const user = userCredential.user;
  //   if (!user.emailVerified) {
  //     await sendEmailVerification(user);
  //     router.push("/verify-email");
  //   }
  // };

  // google login
  const googleLogin = async function () {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;

    try {
      // create firestore user
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        role: "user",
        createdAt: serverTimestamp(),
      });
      return user;
    } catch (err) {
      await user.delete();
      throw err;
    }
  };

  // register
  // const register = async function (email, password, name) {
  //   const userCredential = await createUserWithEmailAndPassword(
  //     auth,
  //     email,
  //     password,
  //   );
  //   const user = userCredential.user;
  //   // update the display name in firebase auth
  //   await updateProfile(user, {
  //     displayName: name,
  //   });
  //   try {
  //     // create firestore user
  //     await setDoc(doc(db, "users", user.uid), {
  //       uid: user.uid,
  //       name: name,
  //       email: user.email,
  //       role: "user",
  //       createdAt: serverTimestamp(),
  //     });
  //     await sendEmailVerification(user);
  //     router.push("/verify-email");
  //     return user;
  //   } catch (err) {
  //     await user.delete();
  //     throw err;
  //   }
  // };

  // logout
  const logout = function () {
    return signOut(auth);
  };

  // reset password
  // const resetPassword = async (email) => {
  //   await sendPasswordResetEmail(auth, email);
  // };

  return (
    <AuthContext.Provider
      value={{
        user,
        logout,
        googleLogin,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// custom hook
export const useAuth = function () {
  return useContext(AuthContext);
};
