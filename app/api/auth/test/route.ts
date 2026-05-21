import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  console.log("URL:", url)
  console.log("Service key length:", serviceKey?.length)
  console.log("Service key start:", serviceKey?.slice(0, 30))

  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Missing env vars", url: !!url, serviceKey: !!serviceKey })
  }

  try {
    const supabase = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    })

    const { data, error } = await supabase.auth.admin.listUsers()

    if (error) {
      return NextResponse.json({ 
        error: error.message, 
        code: error.status,
        url,
        keyLength: serviceKey.length,
        keyStart: serviceKey.slice(0, 20)
      })
    }

    return NextResponse.json({ 
      success: true, 
      userCount: data.users.length,
      url,
      keyLength: serviceKey.length
    })

  } catch (err: any) {
    return NextResponse.json({ error: err.message })
  }
}