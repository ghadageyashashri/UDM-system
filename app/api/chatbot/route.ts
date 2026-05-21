import { NextRequest, NextResponse } from "next/server"

const GROQ_API_KEY = process.env.GROQ_API_KEY
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
const MODEL = "llama-3.3-70b-versatile"

const SYSTEM_PROMPT = `You are the UniChain Assistant — a helpful, friendly AI chatbot for the UniChain platform at MIT Academy of Engineering.

UniChain is a blockchain-powered university document management system. It allows:
- Students to view grades, request transcripts, manage credentials, and control data access
- Faculty to submit grades, issue degree certificates, and manage courses
- Admins to monitor the blockchain system and manage users
- Verifiers (employers/universities) to verify academic credentials using blockchain

You help users with:
- How to use the UniChain portal (login, registration, navigation)
- Understanding their academic credentials and documents
- How to request transcripts or share credentials
- Explaining how blockchain verification works
- General university queries about MIT Academy of Engineering

Keep your answers concise, friendly, and helpful. If you don't know something specific about a student's personal data, tell them to check their portal dashboard.`

export async function POST(req: NextRequest) {
  try {
    if (!GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not set in .env.local" },
        { status: 500 }
      )
    }

    const { messages } = await req.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 })
    }

    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages.slice(-10), // keep last 10 messages for context
        ],
        max_tokens: 512,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      console.error("Groq API error:", error)
      return NextResponse.json({ error: "Failed to get response from Groq" }, { status: 500 })
    }

    const data = await response.json()
    const reply = data.choices?.[0]?.message?.content || "Sorry, I could not generate a response."

    return NextResponse.json({ reply })
  } catch (err: any) {
    console.error("Chatbot API error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}