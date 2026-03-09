import { useState, Dispatch, SetStateAction } from "react";
import Editor from "@monaco-editor/react";
import { Zap, Loader2, Play, TerminalSquare, X } from "lucide-react";

interface CodeEditorProps {
    code: string;
    setCode: Dispatch<SetStateAction<string>>;
    language: string;
    setLanguage: Dispatch<SetStateAction<string>>;
    onExplain: () => void;
    isLoading: boolean;
}

const LANGUAGES = [
    { id: "python", name: "Python" },
    { id: "javascript", name: "JavaScript" },
    { id: "java", name: "Java" },
    { id: "cpp", name: "C++" },
    { id: "c", name: "C" },
];

export default function CodeEditor({
    code,
    setCode,
    language,
    setLanguage,
    onExplain,
    isLoading
}: CodeEditorProps) {
    const [isExecuting, setIsExecuting] = useState(false);
    const [executionOutput, setExecutionOutput] = useState<{
        run?: { stdout: string; stderr: string; code: number };
        compile?: { stdout: string; stderr: string; code: number };
        message?: string;
    } | null>(null);
    const [stdin, setStdin] = useState("");
    const [activeTab, setActiveTab] = useState<"output" | "input">("output");

    const handleRunCode = async () => {
        if (!code.trim()) return;

        setIsExecuting(true);
        setExecutionOutput(null); // Clear previous

        try {
            const res = await fetch("/api/execute", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code, language, stdin })
            });
            const data = await res.json();

            if (data.error) {
                setExecutionOutput({ message: data.error });
            } else {
                setExecutionOutput(data);
            }
        } catch (err) {
            console.error(err);
            setExecutionOutput({ message: "Network error occurred." });
        } finally {
            setIsExecuting(false);
        }
    };

    return (
        <div className="flex flex-col h-full ring-1 ring-gray-200">
            {/* Editor Header */}
            <div className="flex-none flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
                <div className="flex items-center gap-3">
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="bg-white border border-gray-300 text-gray-700 text-sm rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm"
                    >
                        {LANGUAGES.map((lang) => (
                            <option key={lang.id} value={lang.id}>
                                {lang.name}
                            </option>
                        ))}
                    </select>
                    <span className="text-xs text-gray-500 font-medium">Paste your code here</span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => {
                            setCode("");
                        }}
                        className="text-xs font-medium px-3 py-1.5 rounded-md hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        Clear
                    </button>
                    <button
                        onClick={handleRunCode}
                        disabled={isExecuting || !code.trim() || isLoading}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-100 disabled:text-emerald-400 text-white text-sm font-medium px-4 py-1.5 rounded-md transition-all shadow-sm shadow-emerald-500/20"
                    >
                        {isExecuting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Play className="w-4 h-4" />
                        )}
                        Run
                    </button>
                    <button
                        onClick={onExplain}
                        disabled={isLoading || !code.trim() || isExecuting}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-100 disabled:text-indigo-400 text-white text-sm font-medium px-4 py-1.5 rounded-md transition-all shadow-sm shadow-indigo-500/20"
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Zap className="w-4 h-4" />
                        )}
                        Explain
                    </button>
                </div>
            </div>

            {/* Editor Body */}
            <div className="flex-1 w-full bg-white relative">
                <Editor
                    height="100%"
                    language={language}
                    theme="vs-light"
                    value={code}
                    onChange={(val) => setCode(val || "")}
                    options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        fontFamily: "'Geist Mono', monospace",
                        lineHeight: 1.6,
                        padding: { top: 16, bottom: 16 },
                        scrollBeyondLastLine: false,
                        smoothScrolling: true,
                        cursorBlinking: "smooth",
                    }}
                    loading={
                        <div className="flex h-full items-center justify-center text-gray-500">
                            <Loader2 className="w-6 h-6 animate-spin mr-2" />
                            Loading editor...
                        </div>
                    }
                />
            </div>

            {/* Permanent Terminal Output Panel */}
            <div className="flex-none h-64 border-t border-gray-200 bg-gray-50 flex flex-col relative shrink-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <div className="flex items-center px-4 bg-white border-b border-gray-200 gap-6">
                    <button
                        onClick={() => setActiveTab("output")}
                        className={`py-2 text-xs font-mono font-semibold tracking-wide border-b-2 flex items-center gap-2 transition-colors ${activeTab === 'output' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        <TerminalSquare className="w-4 h-4" />
                        EXECUTION OUTPUT
                    </button>
                    <button
                        onClick={() => setActiveTab("input")}
                        className={`py-2 text-xs font-mono font-semibold tracking-wide border-b-2 transition-colors ${activeTab === 'input' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        STANDARD INPUT (STDIN)
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto w-full relative">
                    {activeTab === 'input' && (
                        <div className="absolute inset-0 p-4">
                            <textarea
                                value={stdin}
                                onChange={(e) => setStdin(e.target.value)}
                                placeholder="Enter input here (e.g. for cin, input() or Scanner)..."
                                className="w-full h-full resize-none bg-white border border-gray-200 rounded-md p-3 text-sm font-mono text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            />
                        </div>
                    )}

                    {activeTab === 'output' && (
                        <div className="p-4 font-mono text-sm leading-relaxed text-gray-800 min-h-full">
                            {isExecuting && !executionOutput ? (
                                <div className="flex items-center text-indigo-600 animate-pulse">
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                    Compiling and Executing...
                                </div>
                            ) : executionOutput ? (
                                <div className="space-y-4">
                                    {executionOutput.message && (
                                        <div className="text-red-600 whitespace-pre-wrap">{executionOutput.message}</div>
                                    )}
                                    {executionOutput.compile && executionOutput.compile.stderr && (
                                        <div>
                                            <div className="text-red-600 font-bold mb-1">Compiler Error:</div>
                                            <div className="text-red-700 whitespace-pre-wrap p-3 bg-red-50 border border-red-100 rounded-md">{executionOutput.compile.stderr}</div>
                                        </div>
                                    )}
                                    {executionOutput.run && (
                                        <>
                                            {executionOutput.run.stderr && (
                                                <div>
                                                    <div className="text-red-600 font-bold mb-1">Runtime Error:</div>
                                                    <div className="text-red-700 whitespace-pre-wrap p-3 bg-red-50 border border-red-100 rounded-md">{executionOutput.run.stderr}</div>
                                                </div>
                                            )}
                                            {executionOutput.run.stdout && (
                                                <div>
                                                    <div className="text-gray-800 whitespace-pre-wrap p-3 bg-white border border-gray-200 rounded-md shadow-sm">{executionOutput.run.stdout}</div>
                                                </div>
                                            )}
                                            {executionOutput.run.code !== 0 && !executionOutput.run.stderr && (
                                                <div className="text-amber-600 mt-2 text-xs font-medium bg-amber-50 px-2 py-1 inline-block rounded border border-amber-200">
                                                    Process exited with code {executionOutput.run.code}
                                                </div>
                                            )}
                                            {executionOutput.run.code === 0 && !executionOutput.run.stdout && (
                                                <div className="text-gray-500 italic p-3 bg-white border border-gray-200 rounded-md shadow-sm">Process completed with no output.</div>
                                            )}
                                        </>
                                    )}
                                </div>
                            ) : (
                                <div className="text-gray-400 flex flex-col justify-center h-full items-center">
                                    <span className="italic">Ready. Click Run to see output here.</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
