"use client";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase/firebase.config";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { ImageIcon, MessageCircle, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ChatSidebar() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [chats, setChats] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const { id } = useParams();

  const getConversationName = (chat) => {
    if (!user) return "";
    return chat.ownerId === user.uid ? chat.requesterName : chat.ownerName;
  };

  const updateTime = (createdAt) => {
    if (!createdAt) return "";
    const created = createdAt.seconds * 1000;
    // use the stable `now` state instead of calling Date.now() during render
    const diff = Math.floor((now - created) / 1000);

    if (diff < 60) return "Just now";
    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes} minutes ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return `${days} days ago`;
  };

  // stable "now" state updated in an effect so we don't call Date.now() during render
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(iv);
  }, []);

  const hasUnread = (chat) => {
    if (!chat.updatedAt) return false;
    if (user.uid === chat.ownerId) {
      return (
        chat.lastMessageSenderId !== user.uid &&
        (!chat.ownerLastReadAt ||
          chat.updatedAt.seconds > chat.ownerLastReadAt.seconds)
      );
    }
    return (
      chat.lastMessageSenderId !== user.uid &&
      (!chat.requesterLastReadAt ||
        chat.updatedAt.seconds > chat.requesterLastReadAt.seconds)
    );
  };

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

  const searchValue = searchInput.trim().toLowerCase();
  const filteredChats = searchValue
    ? chats.filter((chat) =>
        [chat.itemTitle, getConversationName(chat), chat.lastMessage].some(
          (value) => value?.toLowerCase().includes(searchValue),
        ),
      )
    : chats;

  return (
    <aside className="flex h-full min-h-0 w-full flex-col bg-white">
      <div className="border-b border-gray-100 px-4 py-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-500">
              Inbox
            </p>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-gray-950">
              Messages
            </h1>
          </div>
          <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">
            {chats.length} chats
          </span>
        </div>

        <label className="relative mt-4 block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search chats..."
            className="h-11 w-full rounded-full border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm font-medium text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-primary-300 focus:bg-white focus:ring-4 focus:ring-primary-100"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {loading && (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-3"
              >
                <div className="h-14 w-14 rounded-2xl bg-gray-200" />
                <div className="min-w-0 flex-1 space-y-2 py-1">
                  <div className="h-3 w-2/3 rounded-full bg-gray-200" />
                  <div className="h-3 w-1/2 rounded-full bg-gray-200" />
                  <div className="h-3 w-5/6 rounded-full bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && chats.length === 0 && (
          <div className="grid h-full place-items-center px-6 text-center">
            <div>
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-600">
                <MessageCircle className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-base font-bold text-gray-900">
                No chats yet
              </h2>
              <p className="mt-1 text-sm leading-6 text-gray-500">
                Conversations will appear here when someone requests an item.
              </p>
            </div>
          </div>
        )}

        {!loading && chats.length > 0 && filteredChats.length === 0 && (
          <div className="grid h-full place-items-center px-6 text-center">
            <div>
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-600">
                <Search className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-base font-bold text-gray-900">
                No matching chats
              </h2>
              <p className="mt-1 text-sm leading-6 text-gray-500">
                Try searching by item, person, or message.
              </p>
            </div>
          </div>
        )}

        {!loading && filteredChats.length > 0 && (
          <div className="space-y-2">
            {filteredChats.map((chat) => {
              const active = chat.id === id;

              return (
                <Link
                  key={chat.id}
                  href={`/chats/${chat.id}`}
                  className={`group block rounded-2xl border p-3 transition ${
                    active
                      ? "border-primary-200 bg-primary-50/90 shadow-sm ring-1 ring-primary-100"
                      : "border-transparent bg-white hover:border-gray-100 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-primary-50 ring-1 ring-gray-100">
                      {chat.itemImage ? (
                        <Image
                          alt={chat.itemTitle || "Chat item"}
                          src={chat.itemImage}
                          fill
                          sizes="56px"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-primary-400">
                          <ImageIcon className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2">
                        <h2 className="min-w-0 flex-1 truncate text-sm font-bold text-gray-950">
                          {chat.itemTitle || "Untitled item"}
                        </h2>

                        <span
                          className={`shrink-0 text-[11px] font-semibold ${
                            active ? "text-primary-600" : "text-gray-400"
                          }`}
                        >
                          {updateTime(chat.updatedAt)}
                          {hasUnread(chat) && (
                            <div className="h-2.5 w-2.5 rounded-full bg-primary-500 mx-auto" />
                          )}
                        </span>
                      </div>

                      <p className="mt-0.5 truncate text-xs font-semibold text-gray-500">
                        {getConversationName(chat)}
                      </p>

                      <p
                        className={`mt-1 line-clamp-2 text-sm leading-snug ${
                          hasUnread(chat)
                            ? "font-semibold text-blue-500"
                            : "text-gray-500"
                        }`}
                      >
                        {chat.lastMessageSenderId === user.uid ? "you: " : ""}
                        {chat.lastMessage || "No messages"}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
