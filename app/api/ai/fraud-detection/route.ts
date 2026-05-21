import { NextRequest, NextResponse } from "next/server"
import { getSessionClaimsFromRequest } from "@/lib/auth/session"

/**
 * AI Fraud Detection API Route
 * 
 * This route acts as a bridge between the Next.js frontend and the
 * Python AI microservice. It:
 * 1. Fetches grade records from the UniChain database
 * 2. Sends them to the Python Flask AI service for analysis
 * 3. Returns the fraud detection results to the frontend
 * 
 * The Python AI service uses an Isolation Forest model to detect
 * anomalous grade patterns that may indicate fraud or data tampering.
 */

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:5001"

export async function GET(request: NextRequest) {
  try {
    // Fetch all grade records from the blockchain database
    const { readAllGrades } = await import("@/lib/unichain/service")
    const grades = await readAllGrades()
    return await analyzeWithAI(grades)
  } catch (error) {
    console.error("AI Fraud Detection error:", error)
    return NextResponse.json(
      { success: false, error: "Failed to run fraud detection analysis" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const records = body.records || []

    if (records.length === 0) {
      return NextResponse.json(
        { success: false, error: "No records provided for analysis" },
        { status: 400 }
      )
    }

    return await analyzeWithAI(records)
  } catch (error) {
    console.error("AI Fraud Detection error:", error)
    return NextResponse.json(
      { success: false, error: "Failed to run fraud detection analysis" },
      { status: 500 }
    )
  }
}

async function analyzeWithAI(records: unknown[]) {
  try {
    // Send records to Python AI service
    const aiResponse = await fetch(`${AI_SERVICE_URL}/api/fraud-detection`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ records }),
    })

    if (!aiResponse.ok) {
      throw new Error(`AI service returned status ${aiResponse.status}`)
    }

    const aiResult = await aiResponse.json()
    return NextResponse.json(aiResult)
  } catch (fetchError) {
    // If AI service is not running, return a helpful error
    console.warn("AI service not reachable, returning fallback response")
    return NextResponse.json({
      success: false,
      error: "AI service is not running. Please start it with: cd ai-service && python app.py",
      hint: "The Python AI microservice must be running on port 5001",
    }, { status: 503 })
  }
}
