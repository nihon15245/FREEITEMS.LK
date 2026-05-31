"use client";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase/firebase.config";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import {
  ArrowLeft,
  ImageIcon,
  MessageCircle,
  SendHorizonal,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function ChatWindow() {
  const { id } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [chatDetails, setChatDetails] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [messageInput, setMessageInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const [sendError, setSendError] = useState("");

  const chatPartner =
    user?.uid === chatDetails?.ownerId
      ? chatDetails?.requesterName
      : chatDetails?.ownerName;
  const canUseChat = chatDetails?.participants?.includes(user?.uid);

  const formatMessageTime = (chat) => {
    if (!chat.createdAt) return "";
    const date =
      typeof chat.createdAt.toDate === "function"
        ? chat.createdAt.toDate()
        : new Date(chat.createdAt.seconds * 1000);
    return new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  };

  const sendMessage = async () => {
    const cleanMessage = messageInput.trim();
    if (!cleanMessage || !user || !id || !canUseChat) return;

    try {
      setSending(true);
      setSendError("");

      const batch = writeBatch(db);
      const chatRef = doc(db, "chats", id);
      const messageRef = doc(collection(db, "chats", id, "messages"));

      batch.set(messageRef, {
        text: cleanMessage,
        createdAt: serverTimestamp(),
        senderId: user.uid,
        senderName: user.displayName || "User",
      });

      batch.update(chatRef, {
        updatedAt: serverTimestamp(),
        lastMessage: cleanMessage,
        lastMessageSenderId: user.uid,
      });

      await batch.commit();
      setMessageInput("");
      inputRef.current?.focus();
    } catch (err) {
      console.log(err);
      setSendError("Message failed to send. Please try again.");
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    let ignore = false;
    let unsubscribeMessages;

    if (!id || id === "all" || !user?.uid) {
      return;
    }

    const loadChat = async () => {
      try {
        const chatRef = doc(db, "chats", id);
        const chatSnap = await getDoc(chatRef);

        if (ignore) return;

        if (!chatSnap.exists()) {
          setChatError("Conversation not found.");
          setLoading(false);
          return;
        }

        const chatData = chatSnap.data();

        if (!chatData.participants?.includes(user.uid)) {
          setChatError("You do not have access to this conversation.");
          setLoading(false);
          return;
        }

        setChatDetails(chatData);

        const q = query(
          collection(db, "chats", id, "messages"),
          orderBy("createdAt", "asc"),
        );

        unsubscribeMessages = onSnapshot(
          q,
          (snapshot) => {
            if (ignore) return;
            const fetchedMessages = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
            setMessages(fetchedMessages);
            setLoading(false);
          },
          (err) => {
            console.log(err);
            if (ignore) return;
            setChatError(
              "Could not load messages. Please refresh and try again.",
            );
            setLoading(false);
          },
        );

        if (user.uid === chatData.ownerId) {
          await updateDoc(chatRef, {
            ownerLastReadAt: serverTimestamp(),
          });
        } else {
          await updateDoc(chatRef, {
            requesterLastReadAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.log(err);
        if (ignore) return;
        setChatError("Could not load this conversation.");
        setLoading(false);
      }
    };

    loadChat();

    return () => {
      ignore = true;
      unsubscribeMessages?.();
    };
  }, [id, user?.uid]);

  return (
    <div className="relative flex h-full min-h-0 overflow-hidden flex-col bg-white">
      <header className="z-30 flex shrink-0 items-center gap-3 border-b border-gray-100 bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:px-5">
        <Link
          href="/chats/all"
          aria-label="Back to conversations"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gray-200 text-gray-600 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-primary-50 ring-1 ring-gray-100">
          {chatDetails?.itemImage ? (
            <Image
              alt={chatDetails.itemTitle || "Chat item"}
              src={chatDetails.itemImage}
              fill
              sizes="48px"
              className="object-cover"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-primary-400">
              <ImageIcon className="h-6 w-6" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-500">
            Chat about
          </p>
          <h1 className="truncate text-base font-black text-gray-950 sm:text-lg">
            {chatDetails ? chatDetails.itemTitle : "Loading conversation..."}
          </h1>
          <p className="truncate text-sm font-medium text-gray-500">
            {chatPartner || "Loading..."}
          </p>
        </div>

        {chatDetails?.itemId && (
          <Link
            href={`/item/${chatDetails.itemId}`}
            className="hidden rounded-full border border-primary-100 bg-primary-50 px-4 py-2 text-sm font-bold text-primary-700 transition hover:border-primary-200 hover:bg-primary-100 sm:inline-flex"
          >
            View item
          </Link>
        )}
      </header>

      <main className="min-h-0 flex-1 overscroll-contain overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(26,127,255,0.10),transparent_22rem)] px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          {loading && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className={`flex animate-pulse ${
                    index % 2 === 0 ? "justify-start" : "justify-end"
                  }`}
                >
                  <div className="h-16 w-2/3 rounded-3xl bg-gray-100 sm:w-1/2" />
                </div>
              ))}
            </div>
          )}

          {!loading && chatError && (
            <div className="grid min-h-[50vh] place-items-center text-center">
              <div>
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-500">
                  <MessageCircle className="h-7 w-7" />
                </div>
                <h2 className="mt-4 text-base font-bold text-gray-900">
                  Chat unavailable
                </h2>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  {chatError}
                </p>
              </div>
            </div>
          )}

          {!loading && !chatError && messages.length === 0 && (
            <div className="grid min-h-[50vh] place-items-center text-center">
              <div>
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-600">
                  <MessageCircle className="h-7 w-7" />
                </div>
                <h2 className="mt-4 text-base font-bold text-gray-900">
                  No messages here yet
                </h2>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  Start the conversation about this free item.
                </p>
              </div>
            </div>
          )}

          {!loading &&
            !chatError &&
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.senderId === user?.uid
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] px-4 py-3 shadow-sm sm:max-w-[70%] ${
                    message.senderId === user?.uid
                      ? "rounded-3xl rounded-br-md bg-primary-600 text-white"
                      : "rounded-3xl rounded-bl-md border border-gray-100 bg-white text-gray-800"
                  }`}
                >
                  {message.senderId !== user?.uid && (
                    <p className="mb-1 text-xs font-bold text-primary-600">
                      {message.senderName || chatPartner}
                    </p>
                  )}
                  <p className="whitespace-pre-wrap wrap-break-words text-sm leading-relaxed">
                    {message.text}
                  </p>
                  {formatMessageTime(message) && (
                    <p
                      className={`mt-1 text-right text-[11px] font-medium ${
                        message.senderId === user?.uid
                          ? "text-primary-100"
                          : "text-gray-400"
                      }`}
                    >
                      {formatMessageTime(message)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <div className="z-30 shrink-0 border-t border-gray-100 bg-white/95 px-4 pt-3 shadow-[0_-10px_30px_rgba(15,23,42,0.04)] backdrop-blur pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
        {sendError && (
          <p className="mx-auto mb-2 max-w-3xl text-sm font-medium text-red-500">
            {sendError}
          </p>
        )}
        <div className="mx-auto flex max-w-3xl items-center gap-2 rounded-full border border-gray-200 bg-gray-50 p-1.5 shadow-inner">
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a reply..."
            className={`min-w-0 flex-1 bg-transparent px-4 text-base sm:text-sm font-medium text-gray-800 outline-none placeholder:text-gray-400 ${sending ? "opacity-50" : "opacity-100"}`}
            value={messageInput}
            onChange={(e) => {
              setMessageInput(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key == "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            disabled={sending || !canUseChat}
          />
          <button
            type="button"
            aria-label="Send message"
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-600 text-white shadow-sm transition hover:bg-primary-700 ${sending || !messageInput.trim() ? "opacity-50" : "opacity-100"}`}
            onClick={() => {
              sendMessage();
            }}
            disabled={sending || !messageInput.trim() || !canUseChat}
          >
            <SendHorizonal className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
