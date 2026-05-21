import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export async function POST(req: NextRequest) {
  try {
    const { email, password, data } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 })
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    // Step 1: Create user WITHOUT metadata first (avoids unexpected_failure)
    const { data: signUpData, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })

    if (signUpError) {
      console.error("🔴 createUser error:", JSON.stringify(signUpError))
      return NextResponse.json({ error: signUpError.message }, { status: 400 })
    }

    const userId = signUpData.user?.id
    console.log("✅ User created:", email, userId)

    // Step 2: Update user metadata separately
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(userId!, {
      user_metadata: {
        full_name: data?.full_name,
        personal_email: data?.personal_email,
        role: data?.role === "student" ? "Student" : 
              data?.role === "faculty" ? "Faculty" :
              data?.role === "admin" ? "Admin" : "Student",
        date_of_birth: data?.date_of_birth,
        gender: data?.gender,
        department: data?.department,
        programme: data?.programme,
        enrollment_id: data?.enrollment_id,
        phone: data?.phone,
        admission_year: data?.join_year ? parseInt(data.join_year) : null,
        mfa_enabled: data?.mfa_enabled ?? true,
      }
    })

    if (updateError) {
      console.warn("⚠️ Metadata update error:", updateError.message)
    }

    // Step 3: Manually insert profile into profiles table
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert({
        id: userId,
        full_name: data?.full_name,
        personal_email: data?.personal_email,
        institutional_email: email,
        role: data?.role === "student" ? "Student" : 
              data?.role === "faculty" ? "Faculty" :
              data?.role === "admin" ? "Admin" : "Student",
        date_of_birth: data?.date_of_birth || null,
        gender: data?.gender || null,
        department: data?.department || null,
        programme: data?.programme || null,
        enrollment_id: data?.enrollment_id || null,
        phone: data?.phone || null,
        admission_year: data?.join_year ? parseInt(data.join_year) : null,
        mfa_enabled: data?.mfa_enabled ?? true,
      })

    if (profileError) {
      console.warn("⚠️ Profile insert error:", profileError.message)
    } else {
      console.log("✅ Profile saved successfully!")
    }

    return NextResponse.json({
      success: true,
      user: signUpData.user,
      mfaUri: null
    })

  } catch (err: any) {
    console.error("🔴 Registration error:", err)
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 })
  }
}