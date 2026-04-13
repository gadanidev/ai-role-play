import ChatContainer from "@/components/chat/ChatContainer";

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-indigo-500/30 flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-5xl h-[90vh] md:h-[85vh] bg-neutral-900 overflow-hidden shadow-2xl flex border border-white/10 relative rounded-[2.5rem]">
        {/* Glow effect */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50 z-10" />
        
        <ChatContainer />
      </div>
    </main>
  );
}
