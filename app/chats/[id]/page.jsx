"use client";
import ProtectedRoute from "@/app/components/functions/ProtectedRoute";
import ChatSidebar from "@/app/components/layouts/ChatSidebar";
import ChatWindow from "@/app/components/layouts/ChatWindow";
import Navbar from "@/app/components/layouts/Navbar";
import { useParams } from "next/navigation";

export default function Chats() {
  const { id } = useParams();
  const isAllPage = id === "all";

  return (
    <ProtectedRoute>
      <Navbar page="chats" />
      <div className="fixed inset-x-0 bottom-0 top-16 z-0 mx-auto max-w-7xl overflow-hidden p-0 sm:p-4">
        <div className="flex h-full min-h-0 overflow-hidden border-gray-200 bg-white shadow-sm sm:rounded-3xl sm:border">
          {/* Sidebar */}
          <div
            className={`${
              isAllPage ? "block w-full md:w-88" : "hidden md:block md:w-88"
            } border-r border-gray-100 bg-white`}
          >
            <ChatSidebar />
          </div>

          {/* Empty State */}
          {isAllPage && (
            <div className="hidden flex-1 items-center justify-center bg-[radial-gradient(circle_at_center,rgba(26,127,255,0.10),transparent_24rem)] md:flex">
              <div className="max-w-sm text-center">
                <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-primary-200" />
                <h1 className="text-2xl font-black tracking-tight text-gray-950">
                  Select a conversation
                </h1>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Pick a chat from the sidebar to continue discussing a free
                  item.
                </p>
              </div>
            </div>
          )}

          {/* Chat Window */}
          {!isAllPage && (
            <div className="min-h-0 w-full flex-1 bg-white">
              <ChatWindow key={id} />
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
