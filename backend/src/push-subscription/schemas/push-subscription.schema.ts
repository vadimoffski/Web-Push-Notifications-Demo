import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PushSubscriptionDocument = PushSubscription & Document;

@Schema({ timestamps: true })
export class PushSubscription {
  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
  @Prop({ required: true, unique: true })
  endpoint: string;

  @Prop({ required: true })
  p256dh: string;

  @Prop({ required: true })
  auth: string;

  @Prop({ default: true })
  active: boolean;

  @Prop({ type: Date, default: Date.now })
  subscribedAt: Date;

  @Prop()
  userAgent?: string;

  @Prop()
  ipAddress?: string;
}

export const PushSubscriptionSchema = SchemaFactory.createForClass(PushSubscription);
