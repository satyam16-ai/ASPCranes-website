import { connectDB } from '@/lib/db';
import mongoose from 'mongoose';

// GET /api/health — Public, no auth, always responds
export async function GET() {
  let dbStatus = 'disconnected';
  try {
    await connectDB();
    dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  } catch {
    dbStatus = 'error';
  }

  return Response.json({
    success: true,
    status: 'online',
    db_status: dbStatus,
    time: new Date(),
  });
}
