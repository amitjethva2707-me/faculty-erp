import Notification from '@/models/Notification';
import connectToDatabase from '@/lib/db';
import mongoose from 'mongoose';

export async function getNotificationsForFaculty(facultyId: string, options: { page?: number; limit?: number; unreadOnly?: boolean } = {}) {
  await connectToDatabase();
  const { page = 1, limit = 20, unreadOnly = false } = options;

  const filter: Record<string, unknown> = {
    $or: [
      { recipientType: 'all' },
      { recipientType: 'faculty', recipientId: new mongoose.Types.ObjectId(facultyId) },
    ],
  };
  if (unreadOnly) filter.readStatus = false;

  const skip = (page - 1) * limit;
  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ ...filter, readStatus: false }),
  ]);

  return { notifications, total, unreadCount, page, pages: Math.ceil(total / limit) };
}

export async function markAsRead(id: string, facultyId: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid notification ID');
  return Notification.findByIdAndUpdate(id, { $set: { readStatus: true } }, { new: true }).lean();
}

export async function markAllAsRead(facultyId: string) {
  await connectToDatabase();
  return Notification.updateMany(
    {
      $or: [
        { recipientType: 'all' },
        { recipientType: 'faculty', recipientId: new mongoose.Types.ObjectId(facultyId) },
      ],
      readStatus: false,
    },
    { $set: { readStatus: true } }
  );
}

export async function createNotification(data: {
  title: string;
  message: string;
  type?: 'alert' | 'info' | 'success' | 'warning';
  recipientType?: 'faculty' | 'all' | 'department';
  recipientId?: string;
  department?: string;
  link?: string;
}) {
  await connectToDatabase();
  return Notification.create(data);
}

export async function getUnreadCount(facultyId: string) {
  await connectToDatabase();
  return Notification.countDocuments({
    $or: [
      { recipientType: 'all' },
      { recipientType: 'faculty', recipientId: new mongoose.Types.ObjectId(facultyId) },
    ],
    readStatus: false,
  });
}
