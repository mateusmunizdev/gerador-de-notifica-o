/* global process */
/* eslint-env node */

export async function handler(event) {
    if (event.httpMethod !== "POST") {
        return {
            statusCode: 405,
            body: JSON.stringify({ error: "Method Not Allowed" })
        };
    }

    try {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            console.error("Missing GROQ_API_KEY");
            return {
                statusCode: 500,
                body: JSON.stringify({ error: "Server configuration error: Missing API Key" })
            };
        }

        const body = JSON.parse(event.body);
        const { problema, contexto } = body;

        if (!problema) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: "Missing required fields" })
            };
        }

        let prompt = `
Você é um analista de suporte técnico da área de telecomunicações.

Atue como um profissional experiente em:
- redes de computadores
- redes wireless
- enlaces de rádio
- fibra óptica
- equipamentos de telecom (ONT, ONU, roteadores, switches, APs)

Gere uma descrição de chamado técnica, clara e objetiva, com linguagem profissional.
Não faça diagnósticos.
Não sugira soluções.
Não invente causas, testes ou informações que não foram fornecidas.

A descrição deve apenas organizar o relato do problema informado,
de forma adequada para abertura de chamado técnico.

Use frases diretas, sem termos comerciais ou explicações desnecessárias.
`;


        if (contexto) {
            prompt += `
    Contexto anterior (o que já foi gerado):
    ${contexto}

    Nova solicitação do usuário (baseado no contexto acima):
    ${problema}
            `;
        } else {
            prompt += `
    Problema: ${problema}
            `;
        }

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    { role: "system", content: "Você é um assistente útil e técnico." },
                    { role: "user", content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 1000,
                top_p: 1,
                frequency_penalty: 0,
                presence_penalty: 0
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Groq API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const generatedText = data.choices[0].message.content;

        return {
            statusCode: 200,
            body: JSON.stringify({
                descricao: generatedText
            })
        };
    } catch (error) {
        console.error("Function error:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: `Erro ao gerar descrição: ${error.message}` })
        };
    }
}
