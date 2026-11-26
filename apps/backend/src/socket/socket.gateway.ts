import { Injectable, Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessageService } from '../message/message.service';
import { getFrontendOrigins } from '../shared/config/frontend-origins';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: getFrontendOrigins(),
    credentials: true,
  },
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(SocketGateway.name);
  private readonly userSockets = new Map<string, Set<string>>();
  private readonly userActivities = new Map<string, string>();

  constructor(private readonly messageService: MessageService) {}

  handleConnection(socket: Socket) {
    this.logger.log(`Client connected: ${socket.id}`);
  }

  handleDisconnect(socket: Socket) {
    const userId = socket.data.userId as string | undefined;
    if (userId) {
      const sockets = this.userSockets.get(userId);
      sockets?.delete(socket.id);

      if (sockets?.size === 0) {
        this.userSockets.delete(userId);
        this.userActivities.delete(userId);
        this.server.emit('user_disconnected', userId);
      }
    }

    this.logger.log(`Client disconnected: ${socket.id}`);
  }

  @SubscribeMessage('user_connected')
  handleUserConnected(
    @MessageBody() userId: string,
    @ConnectedSocket() socket: Socket,
  ) {
    if (!userId?.trim()) {
      return;
    }

    const sockets = this.userSockets.get(userId) ?? new Set<string>();
    const isFirstConnection = sockets.size === 0;
    sockets.add(socket.id);
    this.userSockets.set(userId, sockets);
    socket.data.userId = userId;
    socket.join(userId);

    if (!this.userActivities.has(userId)) {
      this.userActivities.set(userId, 'Idle');
    }

    if (isFirstConnection) {
      this.server.emit('user_connected', userId);
    }
    socket.emit('users_online', Array.from(this.userSockets.keys()));
    this.server.emit('activities', Array.from(this.userActivities.entries()));
  }

  @SubscribeMessage('update_activity')
  handleUpdateActivity(
    @MessageBody() payload: { activity: string },
    @ConnectedSocket() socket: Socket,
  ) {
    const userId = socket.data.userId as string | undefined;
    if (!userId || !payload?.activity) {
      return;
    }

    this.userActivities.set(userId, payload.activity);
    this.server.emit('activity_updated', {
      userId,
      activity: payload.activity,
    });
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @MessageBody() data: { receiverId: string; content: string },
    @ConnectedSocket() socket: Socket,
  ) {
    const senderId = socket.data.userId as string | undefined;
    const receiverId = data?.receiverId?.trim();
    const content = data?.content?.trim();

    if (!senderId || !receiverId || !content) {
      socket.emit('message_error', 'Không thể gửi tin nhắn lúc này.');
      return;
    }

    try {
      const message = await this.messageService.create({
        senderId,
        receiverId,
        content,
      });

      this.server.to(receiverId).emit('receive_message', message);
      this.server.to(senderId).emit('message_sent', message);
    } catch (error) {
      this.logger.error(
        'Failed to save chat message',
        error instanceof Error ? error.stack : undefined,
      );
      socket.emit('message_error', 'Gửi tin nhắn thất bại. Vui lòng thử lại.');
    }
  }
}
