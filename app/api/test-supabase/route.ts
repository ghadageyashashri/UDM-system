import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  
  const admin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  })

  // Test 1: list users
  const { data: users, error: userError } = await admin.auth.admin.listUsers()
  
  // Test 2: try creating a simple test user
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: "test123@example.com",
    password: "Test123456!",
    email_confirm: true,
  })

  return NextResponse.json({
    userError: userError?.message,
    createError: createError?.message,
    createCode: (createError as any)?.code,
    created: created?.user?.email,
    userCount: users?.users?.length
  })
}