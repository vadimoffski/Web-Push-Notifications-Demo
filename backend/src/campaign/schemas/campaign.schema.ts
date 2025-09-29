import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CampaignDocument = Campaign & Document;

export enum CampaignStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  PAUSED = 'paused',
}

@Schema({ timestamps: true })
export class Campaign {
  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  body: string;

  @Prop()
  icon?: string;

  @Prop()
  badge?: string;

  @Prop()
  image?: string;

  @Prop({ type: Object })
  data?: Record<string, any>;

  @Prop({
    type: String,
    enum: Object.values(CampaignStatus),
    default: CampaignStatus.PENDING,
  })
  status: CampaignStatus;

  @Prop({ default: 0 })
  totalSubscriptions: number;

  @Prop({ default: 0 })
  successfulDeliveries: number;

  @Prop({ default: 0 })
  failedDeliveries: number;

  @Prop()
  scheduledAt?: Date;

  @Prop()
  startedAt?: Date;

  @Prop()
  completedAt?: Date;

  @Prop({ type: [String] })
  errors?: string[];
}

export const CampaignSchema = SchemaFactory.createForClass(Campaign);
