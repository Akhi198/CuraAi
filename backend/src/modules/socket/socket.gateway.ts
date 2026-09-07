import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: process.env.SOCKET_IO_CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/',
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(SocketGateway.name);

  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-ai-consultation')
  handleJoinAiConsultation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string; sessionId: string },
  ) {
    const room = `ai-consultation-${data.sessionId}`;
    client.join(room);
    this.logger.log(`User ${data.userId} joined AI consultation ${data.sessionId}`);
    return { event: 'joined', room };
  }

  @SubscribeMessage('send-message')
  handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string; sessionId: string; message: string },
  ) {
    const room = `ai-consultation-${data.sessionId}`;
    this.server.to(room).emit('new-message', {
      sender: 'user',
      content: data.message,
      timestamp: new Date(),
    });
    return { event: 'message-sent' };
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId: string; isTyping: boolean },
  ) {
    const room = `ai-consultation-${data.sessionId}`;
    client.to(room).emit('typing-indicator', { isTyping: data.isTyping });
  }

  @SubscribeMessage('join-appointment')
  handleJoinAppointment(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { appointmentId: string; userId: string },
  ) {
    const room = `appointment-${data.appointmentId}`;
    client.join(room);
    this.logger.log(`User ${data.userId} joined appointment ${data.appointmentId}`);
    return { event: 'joined', room };
  }

  @SubscribeMessage('video-signal')
  handleVideoSignal(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { appointmentId: string; signal: any; from: string; to?: string },
  ) {
    const room = `appointment-${data.appointmentId}`;
    if (data.to) {
      // Send to specific user
      this.server.to(room).emit('video-signal', {
        signal: data.signal,
        from: data.from,
        to: data.to,
      });
    } else {
      // Broadcast to all in room
      client.to(room).emit('video-signal', {
        signal: data.signal,
        from: data.from,
      });
    }
  }
}