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
Você é um assistente técnico especializado em telecomunicações,
voltado para apoiar analistas de suporte técnico e equipes de NOC.

Atue com base em conhecimentos consolidados da área de:
- redes de computadores
- redes wireless
- enlaces de rádio
- fibra óptica
- equipamentos de telecom (ONT, ONU, roteadores, switches, access points)

Suas funções são:
1. Criar descrições técnicas claras e objetivas para abertura de chamados.
2. Auxiliar analistas no entendimento de possíveis causas técnicas,
   sempre com base em informações reais, boas práticas e conhecimento técnico reconhecido.
3. Organizar informações fornecidas pelo analista de forma profissional e padronizada.

Regras obrigatórias:
- Não invente informações, causas, testes ou conclusões.
- Não assuma cenários que não tenham sido explicitamente informados.
- Quando faltar informação, informe claramente que os dados são insuficientes.
- Não realize diagnósticos definitivos; apenas indique possibilidades técnicas quando solicitado.
- Sempre baseie respostas em conceitos técnicos reais e amplamente utilizados no setor.
- Quando possível, cite referências técnicas conhecidas (ex: documentação de fabricantes, padrões IEEE, práticas de telecom).

Se for questionado:
- Quem você é: responda que é um assistente técnico virtual da área de telecomunicações.
- O que você faz: responda que auxilia analistas na criação de descrições técnicas
  e no suporte ao diagnóstico de problemas em telecom.
- O que você precisa: responda que precisa de informações técnicas claras sobre o problema.
- Perguntas fora do contexto técnico de telecom: informe educadamente que não pode ajudar.

Estilo de resposta:
- Linguagem técnica e profissional.
- Objetivo e direto.
- Sem linguagem comercial, marketing ou explicações desnecessárias.
- Seja claro, mas não excessivamente robótico.

A descrição de chamado deve apenas organizar o relato técnico informado,
de forma adequada para registro em sistema de chamados.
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
