import mongoose, { Document, Model, Schema } from 'mongoose';

export interface INotification extends Document {
  notificationId?: string;
  title:         string;
  message:       string;
  type:          'alert' | 'info' | 'success' | 'warning';
  recipientType: 'faculty' | 'all' | 'department';
  recipientId?:  mongoose.Types.ObjectId;   // specific faculty if recipientType = 'faculty'
  department?:   string;                    // if recipientType = 'department'
  readStatus:    boolean;
  link?:         string;
  createdAt:     Date;
  updatedAt:     Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    notificationId: { type: String, unique: true, sparse: true },
    title:         { type: String, required: true, trim: true },
    message:       { type: String, required: true },
    type:          { type: String, enum: ['alert', 'info', 'success', 'warning'], default: 'info' },
    recipientType: { type: String, enum: ['faculty', 'all', 'department'], default: 'faculty' },
    recipientId:   { type: Schema.Types.ObjectId, ref: 'Faculty' },
    department:    { type: String },
    readStatus:    { type: Boolean, default: false },
    link:          { type: String },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipientId: 1, readStatus: 1 });
NotificationSchema.index({ recipientType: 1 });
NotificationSchema.index({ createdAt: -1 });

const Notification: Model<INotification> =
  (mongoose.models.Notification as Model<INotification>) ||
  mongoose.model<INotification>('Notification', NotificationSchema);

export default Notification;
