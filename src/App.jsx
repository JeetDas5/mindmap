import React from "react";
import { ThemeProvider } from "./context/ThemeContext";
import Mindmap from "./components/Mindmap";

function App() {
  return (
    <ThemeProvider>
      <div className="h-screen w-screen overflow-hidden bg-background text-foreground flex flex-col">
        <header className="h-14 border-b px-6 flex items-center justify-between glass z-10 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-lg shadow-primary/20">
              M
            </div>
            <h1 className="text-xl font-bold tracking-tight">MindMap AI</h1>
          </div>
          <div id="toolbar-portal" />
        </header>

        <main className="flex-1 relative overflow-hidden flex">
          <Mindmap />
          <div id="sidebar-portal" />
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;
