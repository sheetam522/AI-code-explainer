import { motion } from "framer-motion";
import {
    Copy,
    Download,
    TerminalSquare,
    Network,
    ListOrdered,
    Activity,
    Bug,
    Lightbulb,
    FileCode2,
    CheckCircle2
} from "lucide-react";
import { useState, useRef } from "react";
import * as htmlToImage from "html-to-image";
import jsPDF from "jspdf";

interface ExplanationLine {
    line: string | number;
    code: string;
    explanation: string;
}

interface ExplanationData {
    overview?: string;
    algorithm?: string;
    lineByLine?: ExplanationLine[];
    executionSteps?: string[];
    complexity?: {
        time: string;
        timeExplanation: string;
        space: string;
        spaceExplanation: string;
    };
    bugs?: string[];
    optimization?: string;
    pseudocode?: string;
}

interface ExplanationOutputProps {
    explanation: ExplanationData | null;
    isLoading: boolean;
}

const sectionVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

export default function ExplanationOutput({
    explanation,
    isLoading,
}: ExplanationOutputProps) {
    const [copied, setCopied] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);

    const handleCopy = () => {
        if (!explanation) return;
        navigator.clipboard.writeText(JSON.stringify(explanation, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadPDF = async () => {
        if (!contentRef.current || !explanation) return;

        try {
            // Need to wait for fonts and elements to settle
            await new Promise(resolve => setTimeout(resolve, 500));

            const element = contentRef.current;

            // To capture full scroll, we must ensure htmlToImage knows the full dimensions.
            const w = element.scrollWidth;
            const h = element.scrollHeight;

            const imgData = await htmlToImage.toPng(element, {
                backgroundColor: "#f9fafb", // match light mode bg
                pixelRatio: 2, // Increase resolution for crisper text
                width: w,
                height: h,
                skipFonts: true, // Prevents reading cross-origin cssRules often caused by fonts or extensions
                style: {
                    transform: 'none',
                    // Ensure the element isn't constrained during capture
                    maxHeight: 'none',
                    position: 'relative',
                }
            });

            const pdf = new jsPDF("p", "mm", "a4");

            // Calculate dimensions based on A4 ratio and actual image aspect ratio
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            // If the content is very long, it will be scaled down to fit on one PDF page perfectly.
            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
            pdf.save("AI_Code_Explanation.pdf");
        } catch (error) {
            console.error("Could not generate PDF", error);
            alert("Failed to download PDF. This is often caused by browser extensions (like Grammarly or Dark Reader) injecting cross-origin CSS. Try downloading in an incognito window or disabling extensions temporarily.");
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-indigo-400 p-8 text-center space-y-4">
                <div className="relative w-16 h-16">
                    <motion.div
                        className="absolute inset-0 border-t-2 border-indigo-500 rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    />
                    <motion.div
                        className="absolute inset-2 border-r-2 border-purple-500 rounded-full"
                        animate={{ rotate: -360 }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    />
                </div>
                <p className="text-lg font-medium animate-pulse">
                    Analyzing code complexity and identifying algorithms...
                </p>
            </div>
        );
    }

    if (!explanation) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8 text-center">
                <TerminalSquare className="w-16 h-16 mb-4 opacity-20" />
                <h2 className="text-xl font-semibold mb-2 text-gray-400">
                    Awaiting Code
                </h2>
                <p className="max-w-md">
                    Paste your code on the left and click &quot;Explain Code&quot; to get a detailed breakdown of its logic, complexity, and potential bugs.
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full ring-1 ring-gray-200">
            {/* Header Toolbar */}
            <div className="flex-none flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200">
                <h2 className="text-sm font-semibold text-gray-700">Analysis Results</h2>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        {copied ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                        {copied ? "Copied" : "Copy"}
                    </button>
                    <button
                        onClick={handleDownloadPDF}
                        className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        PDF
                    </button>
                </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar" ref={contentRef}>
                <div className="max-w-3xl mx-auto space-y-10 pb-20">

                    {/* Overview Section */}
                    {explanation.overview && (
                        <motion.section variants={sectionVariants} initial="hidden" animate="visible" className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xl font-semibold text-gray-900">
                                <TerminalSquare className="w-5 h-5 text-indigo-500" />
                                Overview
                            </h3>
                            <p className="text-gray-700 leading-relaxed bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                {explanation.overview}
                            </p>
                        </motion.section>
                    )}

                    {/* Algorithm Concept */}
                    {explanation.algorithm && (
                        <motion.section variants={sectionVariants} initial="hidden" animate="visible" className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xl font-semibold text-gray-900">
                                <Network className="w-5 h-5 text-purple-500" />
                                Algorithm & Concepts
                            </h3>
                            <p className="text-gray-700 leading-relaxed bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                {explanation.algorithm}
                            </p>
                        </motion.section>
                    )}

                    {/* Line by Line Details */}
                    {explanation.lineByLine && explanation.lineByLine.length > 0 && (
                        <motion.section variants={sectionVariants} initial="hidden" animate="visible" className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xl font-semibold text-gray-900">
                                <ListOrdered className="w-5 h-5 text-blue-500" />
                                Line-by-Line Breakdown
                            </h3>
                            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                                {explanation.lineByLine.map((item: ExplanationLine, i: number) => {
                                    if (!item) return null;
                                    return (
                                        <div key={i} className={`p-4 flex gap-4 ${i !== 0 ? 'border-t border-gray-100' : ''}`}>
                                            <div className="text-gray-400 font-mono text-sm mt-0.5 min-w-[30px]">
                                                {item.line}
                                            </div>
                                            <div>
                                                <code className="text-sm font-mono text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                                                    {item.code}
                                                </code>
                                                <p className="text-gray-600 mt-2 text-sm">{item.explanation}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.section>
                    )}

                    {/* Execution Steps */}
                    {explanation.executionSteps && explanation.executionSteps.length > 0 && (
                        <motion.section variants={sectionVariants} initial="hidden" animate="visible" className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xl font-semibold text-gray-900">
                                <Activity className="w-5 h-5 text-emerald-500" />
                                Execution Flow
                            </h3>
                            <div className="space-y-3 pl-2">
                                {(explanation.executionSteps || []).map((step: string, i: number) => {
                                    if (!step) return null;
                                    return (
                                        <div key={i} className="flex gap-4">
                                            <div className="flex flex-col items-center">
                                                <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs font-bold border border-emerald-200">
                                                    {i + 1}
                                                </div>
                                                {i !== (explanation.executionSteps?.length || 0) - 1 && (
                                                    <div className="w-px h-full bg-gray-200 my-1"></div>
                                                )}
                                            </div>
                                            <p className="text-gray-600 text-sm mt-0.5 pb-4">{step}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.section>
                    )}

                    {/* Complexity */}
                    {explanation.complexity && (
                        <motion.section variants={sectionVariants} initial="hidden" animate="visible" className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xl font-semibold text-gray-900">
                                <Activity className="w-5 h-5 text-amber-500" />
                                Complexity Analysis
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                    <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Time Complexity</span>
                                    <div className="font-mono text-xl text-amber-600 mt-1">{explanation.complexity.time}</div>
                                    <p className="text-sm text-gray-600 mt-2">{explanation.complexity.timeExplanation}</p>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                    <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Space Complexity</span>
                                    <div className="font-mono text-xl text-amber-600 mt-1">{explanation.complexity.space}</div>
                                    <p className="text-sm text-gray-600 mt-2">{explanation.complexity.spaceExplanation}</p>
                                </div>
                            </div>
                        </motion.section>
                    )}

                    {/* Bugs */}
                    {explanation.bugs && explanation.bugs.length > 0 && (
                        <motion.section variants={sectionVariants} initial="hidden" animate="visible" className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xl font-semibold text-gray-900">
                                <Bug className="w-5 h-5 text-red-500" />
                                Potential Issues & Bugs
                            </h3>
                            <ul className="bg-red-50 border border-red-100 rounded-xl p-4 space-y-2">
                                {explanation.bugs.map((bug: string, i: number) => {
                                    if (!bug) return null;
                                    return (
                                        <li key={i} className="flex gap-2 text-red-800 text-sm">
                                            <span className="text-red-500 mt-0.5">•</span>
                                            {bug}
                                        </li>
                                    );
                                })}
                            </ul>
                        </motion.section>
                    )}

                    {/* Optimization */}
                    {explanation.optimization && (
                        <motion.section variants={sectionVariants} initial="hidden" animate="visible" className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xl font-semibold text-gray-900">
                                <Lightbulb className="w-5 h-5 text-yellow-500" />
                                Optimized Version
                            </h3>
                            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                                <div className="bg-gray-50 px-4 py-2 text-xs text-gray-500 font-medium border-b border-gray-200 flex justify-between">
                                    <span>Optimized Code</span>
                                </div>
                                <pre className="p-4 overflow-x-auto text-sm font-mono text-gray-800">
                                    <code>{explanation.optimization}</code>
                                </pre>
                            </div>
                        </motion.section>
                    )}

                    {/* Pseudocode */}
                    {explanation.pseudocode && (
                        <motion.section variants={sectionVariants} initial="hidden" animate="visible" className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xl font-semibold text-gray-900">
                                <FileCode2 className="w-5 h-5 text-teal-500" />
                                Pseudocode
                            </h3>
                            <div className="bg-teal-50/50 border border-teal-100 rounded-xl p-4">
                                <pre className="overflow-x-auto text-sm font-mono text-teal-800 p-2">
                                    <code>{explanation.pseudocode}</code>
                                </pre>
                            </div>
                        </motion.section>
                    )}

                </div>
            </div>
        </div>
    );
}
