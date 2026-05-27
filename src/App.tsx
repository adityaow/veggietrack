import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { VegetableScanner } from "./VegetableScanner";
import { ScanHistory } from "./ScanHistory";
import { useState, useEffect } from "react";

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Load theme preference from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(savedTheme === 'dark' || (!savedTheme && prefersDark));
  }, []);

  // Apply theme to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors">
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm h-16 flex justify-between items-center border-b border-gray-200 dark:border-gray-700 shadow-sm px-4">
        <h2 className="text-xl font-semibold text-primary dark:text-green-400">🥬 Leefy</h2>
        <div className="flex items-center gap-3">
          <Authenticated>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDarkMode ? "☀️" : "🌙"}
            </button>
            <SignOutButton />
          </Authenticated>
        </div>
      </header>
      <main className="flex-1 p-4">
        <Content />
      </main>
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4 px-4 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Made with ❤️ by <span className="font-semibold text-primary dark:text-green-400">Aditya</span>
        </p>
      </footer>
      <Toaster theme={isDarkMode ? "dark" : "light"} />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const [activeTab, setActiveTab] = useState<"scanner" | "history">("scanner");

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary dark:border-green-400"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Unauthenticated>
        <div className="text-center py-12">
          <h1 className="text-4xl font-bold text-primary dark:text-green-400 mb-4">
            🥬 Leefy
          </h1>
          <p className="text-xl text-secondary dark:text-gray-300 mb-8">
            AI powered fruit & vegetable recognition and weight estimation.
          </p>
          <div className="max-w-md mx-auto">
            <SignInForm />
          </div>
        </div>
      </Unauthenticated>

      <Authenticated>
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-primary dark:text-green-400 mb-2">
            Welcome back, {loggedInUser?.email?.split("@")[0]}!
          </h1>
          <p className="text-secondary dark:text-gray-300">
            Scan fruits and vegetables to identify them and estimate their weight.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg w-fit">
          <button
            onClick={() => setActiveTab("scanner")}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === "scanner"
                ? "bg-white dark:bg-gray-700 text-primary dark:text-green-400 shadow-sm"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            📷 Scanner
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === "history"
                ? "bg-white dark:bg-gray-700 text-primary dark:text-green-400 shadow-sm"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            📋 History
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "scanner" && <VegetableScanner />}
        {activeTab === "history" && <ScanHistory />}
      </Authenticated>
    </div>
  );
}
