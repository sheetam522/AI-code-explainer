import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import os from "os";

const execAsync = promisify(exec);

// Custom execution wrapper that writes stdin to the child process before awaiting completion
const execWithStdin = (command: string, stdinData: string, timeoutMs = 5000): Promise<{ stdout: string; stderr: string }> => {
    return new Promise((resolve, reject) => {
        const child = exec(command, { timeout: timeoutMs }, (error, stdout, stderr) => {
            if (error) {
                // Attach stdout/stderr explicitly so our catch block can extract the output properly
                (error as any).stdout = stdout;
                (error as any).stderr = stderr;
                reject(error);
                return;
            }
            resolve({ stdout, stderr });
        });

        // If user provided input, pipe it down to the child process
        if (stdinData && child.stdin) {
            child.stdin.write(stdinData);
            child.stdin.end(); // close stream so the process doesn't hang waiting for EOF
        }
    });
};

export async function POST(req: Request) {
    try {
        const { code, language, stdin } = await req.json();

        if (!code) {
            return NextResponse.json({ error: "Code is required" }, { status: 400 });
        }

        const tempDir = await mkdir(path.join(os.tmpdir(), `aiexec_${Date.now()}`), { recursive: true });
        let stdout = "";
        let stderr = "";
        let codeExit = 0;

        try {
            switch (language) {
                case "javascript": {
                    const filePath = path.join(tempDir as string, "script.js");
                    await writeFile(filePath, code);
                    const { stdout: out, stderr: err } = await execWithStdin(`node ${filePath}`, stdin);
                    stdout = out;
                    stderr = err;
                    break;
                }
                case "python": {
                    const filePath = path.join(tempDir as string, "script.py");
                    await writeFile(filePath, code);
                    const { stdout: out, stderr: err } = await execWithStdin(`python3 ${filePath}`, stdin);
                    stdout = out;
                    stderr = err;
                    break;
                }
                case "java": {
                    // Java requires the public class name to match the filename
                    const classMatch = code.match(/public\s+class\s+([A-Za-z0-9_]+)/);
                    const className = classMatch ? classMatch[1] : "Main";
                    const filePath = path.join(tempDir as string, `${className}.java`);
                    await writeFile(filePath, code);
                    const { stdout: out, stderr: err } = await execWithStdin(`java ${filePath}`, stdin);
                    stdout = out;
                    stderr = err;
                    break;
                }
                case "cpp": {
                    const filePath = path.join(tempDir as string, "main.cpp");
                    const outPath = path.join(tempDir as string, "a.out");
                    await writeFile(filePath, code);
                    await execAsync(`clang++ -O3 -std=c++17 ${filePath} -o ${outPath}`, { timeout: 5000 });
                    const { stdout: out, stderr: err } = await execWithStdin(outPath, stdin);
                    stdout = out;
                    stderr = err;
                    break;
                }
                case "c": {
                    const filePath = path.join(tempDir as string, "main.c");
                    const outPath = path.join(tempDir as string, "a.out");
                    await writeFile(filePath, code);
                    await execAsync(`clang -O3 ${filePath} -o ${outPath}`, { timeout: 5000 });
                    const { stdout: out, stderr: err } = await execWithStdin(outPath, stdin);
                    stdout = out;
                    stderr = err;
                    break;
                }
                default:
                    return NextResponse.json({ error: "Unsupported language for local execution" }, { status: 400 });
            }
        } catch (execError: any) {
            codeExit = execError.code || 1;
            stderr = execError.stderr || execError.message;
            stdout = execError.stdout || "";
        }

        // Return a shape similar to Piston for our frontend to map
        return NextResponse.json({
            language,
            run: {
                stdout,
                stderr,
                code: codeExit,
            }
        });
    } catch (error) {
        console.error("Local Execution API Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
