"use client";

import { useState } from "react";
import CodeEditor from "@/components/CodeEditor";
import ExplanationOutput from "@/components/ExplanationOutput";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { explanationSchema } from "@/lib/schema";

export default function Home() {
  const [code, setCode] = useState<string>("");
  const [language, setLanguage] = useState<string>("cpp");

  // stream JSON from Next.js server directly to state
  const { object, submit, isLoading } = useObject({
    api: "/api/explain",
    schema: explanationSchema,
  });

  const handleExplain = async () => {
    if (!code.trim()) return;
    submit({ code, language });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900 overflow-hidden">
      {/* Header */}
      <header className="flex-none flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white/80 backdrop-blur-sm z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xl ring-1 ring-indigo-500/50">
            A
          </div>
          <h1 className="text-xl font-semibold tracking-tight">AI Code Explainer</h1>
          <span className="text-xs px-2 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">For Students</span>
        </div>
      </header>

      {/* Main Content: Split Screen */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel: Code Editor */}
        <section className="w-1/2 flex flex-col border-r border-gray-200 bg-white">
          <CodeEditor
            code={code}
            setCode={setCode}
            language={language}
            setLanguage={setLanguage}
            onExplain={handleExplain}
            isLoading={isLoading}
          />
        </section>

        {/* Right Panel: AI Output */}
        <section className="w-1/2 flex flex-col bg-gray-50 relative">
          <ExplanationOutput
            explanation={object as any}
            isLoading={isLoading}
          />
        </section>
      </main>
    </div>
  );
}
