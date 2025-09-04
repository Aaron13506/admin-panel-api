import { ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';

const config = new Config();

export const natsProviders = [
  {
    provide: 'AUTH_SERVICE',
    useFactory: () => {
      return ClientProxyFactory.create({
        transport: Transport.NATS,
        options: {
          url: config.NATS_URL,
        },
      });
    },
  },
  {
    provide: 'USER_SERVICE',
    useFactory: () => {
      return ClientProxyFactory.create({
        transport: Transport.NATS,
        options: {
          url: config.NATS_URL,
        },
      });
    },
  },
  {
    provide: 'COIN_SERVICE',
    useFactory: () => {
      return ClientProxyFactory.create({
        transport: Transport.NATS,
        options: {
          url: config.NATS_URL,
        },
      });
    },
  },
  {
    provide: 'CLIENTS_SERVICE',
    useFactory: () => {
      return ClientProxyFactory.create({
        transport: Transport.NATS,
        options: {
          url: config.NATS_URL,
        },
      });
    },
  },
  // Provider for recording operations in the history
  {
    provide: 'HISTORICAL_SERVICE',
    useFactory: () => {
      return ClientProxyFactory.create({
        transport: Transport.NATS,
        options: {
          url: config.NATS_URL,
        },
      });
    },
  },
  // Provider for communicate with backend app
  {
    provide: 'BACKEND_NATS_SERVICE',
    useFactory: () => {
      return ClientProxyFactory.create({
        transport: Transport.NATS,
        options: {
          url: config.BACKEND_NATS_URL,
        },
      });
    },
  },
  // Provider for Roles operations in api
  {
    provide: 'ROLES_SERVICE',
    useFactory: () => {
      return ClientProxyFactory.create({
        transport: Transport.NATS,
        options: {
          url: config.NATS_URL,
        },
      });
    },
  },

  // Provider for Permissions operations in api
  {
    provide: 'PERMISSIONS_SERVICE',
    useFactory: () => {
      return ClientProxyFactory.create({
        transport: Transport.NATS,
        options: {
          url: config.NATS_URL,
        },
      });
    },
  },
];
