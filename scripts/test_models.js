import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '../.env');

try {
    const env = fs.readFileSync(envPath, "utf-8");
    const key = env.split("GEMINI_API_KEY=")[1].split('\n')[0].trim();

    const genAI = new GoogleGenerativeAI(key);
    const models = ["gemini-1.5-flash", "gemini-pro"];

    async function test() {
        console.log("Starting debug test...");
        for (const m of models) {
            console.log(`Testing ${m}...`);
            try {
                const model = genAI.getGenerativeModel({ model: m });
                await model.generateContent("Hello");
                console.log(`SUCCESS: ${m}`);
            } catch (e) {
                console.log(`FAILED: ${m}`);
                // Try to extract status
                if (e.response) {
                    console.log(`Status: ${e.response.status}`);
                    console.log(`Body: ${JSON.stringify(e.response)}`); // might be large, but useful
                } else {
                    console.log(`Error Msg: ${e.message}`);
                }
            }
        }
    }
    test();

} catch (err) {
    console.log("Error:", err);
}
