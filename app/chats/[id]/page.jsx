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
      <div className="mt-1 flex h-[calc(100vh-64px)] overflow-hidden max-w-7xl mx-auto">
        {/* Sidebar */}
        <div
          className={`${
            isAllPage ? "block w-full md:w-87.5" : "hidden md:block md:w-87.5"
          } border-r border-gray-200 bg-white`}
        >
          <ChatSidebar />
        </div>

        {/* Empty State */}
        {isAllPage && (
          <div className="hidden flex-1 items-center justify-center md:flex">
            <p className="text-sm text-gray-500">Select a conversation</p>
          </div>
        )}

        {/* Chat Window */}
        {!isAllPage && (
          <div className="w-full flex-1 bg-white">
            <ChatWindow />
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
