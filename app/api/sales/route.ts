// app/api/sales/route.ts
import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id,
        CONVERT_TZ(sale_date, '+00:00', '+08:00') AS sale_date,  -- Philippine time!
        product,
        quantity,
        price,
        rating,
        total
      FROM sales 
      ORDER BY sale_date ASC
    `);
    return NextResponse.json(rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch sales' }, { status: 500 });
  }
}