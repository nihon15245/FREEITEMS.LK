import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase/firebase.config";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ChatSidebar() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [chats, setChats] = useState([]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "chats"),
      where("participants", "array-contains", user.uid),
      orderBy("updatedAt", "desc"),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedChats = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setChats(fetchedChats);
        setLoading(false);
      },
      (err) => {
        console.log(err);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [user]);
  return (
    <aside className="w-full h-full px-4">
      <div>
        <h1 className="text-2xl">Messages</h1>
        <input
          type="text"
          placeholder="Search chats..."
          className="border border-gray-500 w-full p-2"
        />
      </div>
      <div>
        {loading && (
          <div className="w-full mx-auto text-gray-500">
            Loading Conversations...
          </div>
        )}
        {!loading && chats.length === 0 && (
          <div className="w-full mx-auto text-gray-500">No chats available</div>
        )}
        {!loading && (
          <div className="w-full space-y-1">
            {chats.map((chat) => (
              <Link href={/chats/}></Link>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
