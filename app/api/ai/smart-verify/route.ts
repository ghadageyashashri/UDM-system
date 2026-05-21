import { NextRequest, NextResponse } from "next/server"

/**
 * AI Smart Verification API Route
 * 
 * This route enhances the existing credential verification system
 * with AI-powered trust scoring. It:
 * 1. Receives credential data (from verifier portal or API)
 * 2. Sends it to the Python Flask AI service
 * 3. Returns an AI trust score alongside blockchain verification
 * 
 * The Python AI service uses Gradient Boosting + rule-based checks
 * to provide a comprehensive trust assessment.
 */

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:5001"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const credential = body.credential

    if (!credential) {
      return NextResponse.json(
        { success: false, error: "No credential provided for verification" },
        { status: 400 }
      )
    }

    // Send credential to Python AI service for smart verification
    const aiResponse = await fetch(`${AI_SERVICE_URL}/api/smart-verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    })

    if (!aiResponse.ok) {
      throw new Error(`AI service returned status ${aiResponse.status}`)
    }

    const aiResult = await aiResponse.json()
    return NextResponse.json(aiResult)
  } catch (fetchError) {
    console.warn("AI service not reachable for smart verification")
    return NextResponse.json({
      success: false,
      error: "AI service is not running. Please start it with: cd ai-service && python app.py",
      hint: "The Python AI microservice must be running on port 5001",
    }, { status: 503 })
  }
}
