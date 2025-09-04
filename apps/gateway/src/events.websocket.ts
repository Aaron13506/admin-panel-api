import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SqlService } from '@app/sql';
import { Socket } from 'socket.io-client';

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})
export class EventSocket {
  private wsClients: Socket[] = [];
  private requestedEvents = new Map<string, string[]>();
  @WebSocketServer() server: Server;
  constructor(private readonly prisma: SqlService) {}

  async handleConnection(client: any) {
    console.log('connected', client.id);
    this.wsClients.push(client);
    console.log(
      'clients',
      this.wsClients.map((client) => client.id),
    );
  }

  handleDisconnect(client: Socket) {
    for (const c of this.wsClients) {
      if (c.id === client.id) {
        this.wsClients.splice(this.wsClients.indexOf(c), 1);
      }
    }
  }

  @SubscribeMessage('add')
  addEvents(
    @ConnectedSocket() client: Socket,
    @MessageBody() events: string[],
  ) {
    this.requestedEvents[client.id] = events;
    console.log('add events', this.requestedEvents);
  }

  @SubscribeMessage('notify')
  handleEvent(client: any, payload: any) {
    for (const ws of this.wsClients) {
      const notify = [];
      console.log('updating client');

      console.log(ws.id);
      const requested = this.requestedEvents[ws.id];
      console.log('requested', this.requestedEvents);
      console.log('requested', requested);
      if (!requested) {
        continue;
      }
      for (const r of requested) {
        console.log('requested event', r);
        for (const event of payload) {
          if (event.id === r) {
            notify.push(event);
          }
        }
      }

      if (notify.length > 0) {
        ws.emit('update', notify);
      }
    }
  }
}
