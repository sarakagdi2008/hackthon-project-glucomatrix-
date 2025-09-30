
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Use POST" }), { headers: corsHeaders, status: 405 })
  }

  try {
    const body = await req.json()
    const reports = body?.reports
    if (!Array.isArray(reports)) {
      return new Response(JSON.stringify({ error: "`reports` must be an array" }), { headers: corsHeaders, status: 400 })
    }

    // Initialize Supabase
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    )

    // Example save (dummy – you can add real AI analysis logic later)
    const { data, error } = await supabase
      .from("diabetic_analyses")
      .insert({
        reports_data: reports,
        analysis_result: { message: "AI analysis placeholder" },
        created_at: new Date().toISOString(),
      })
      .select()

    if (error) throw error

    return new Response(
      JSON.stringify({ success: true, analysis_id: data?.[0]?.id ?? null }),
      { headers: corsHeaders, status: 200 },
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { headers: corsHeaders, status: 400 },
    )
  }
})
