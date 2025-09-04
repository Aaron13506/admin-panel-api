import { Config } from 'libs/config.module';
import * as mongoose from 'mongoose';

const config = new Config();

export const mongoProviders = [
  {
    provide: 'DATABASE_CONNECTION',
    useFactory: (): Promise<typeof mongoose> =>
      mongoose.connect(config.MONGODB_URL),
  },
];
