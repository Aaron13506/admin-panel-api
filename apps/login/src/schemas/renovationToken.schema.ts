import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RenovationTokenDocument = HydratedDocument<RenovationToken>;
@Schema({ timestamps: true })
export class RenovationToken {
  @Prop({ unique: true })
  token: string;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  userId: string;

  @Prop()
  clientIpAddress: string;
  
  @Prop()
  expiresAt: Date;
}
export const RenovationTokenSchema =
  SchemaFactory.createForClass(RenovationToken);
