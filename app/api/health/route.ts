import { NextResponse } from 'next/server'
import { sql } from 'drizzle-orm'
import { db } from '@/db'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function GET() {
  try {
    await db.execute(sql`select 1`)
    return NextResponse.json(
      { success: true, message: 'ok', database: 'connected' },
      { status: 200, headers: corsHeaders }
    )
  } catch (err) {
    console.error('Health check DB error:', err)
    return NextResponse.json(
      { success: false, message: 'Database unavailable' },
      { status: 503, headers: corsHeaders }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  })
}
