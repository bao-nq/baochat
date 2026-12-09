import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { env } from '../config/env';
import type { ApiErrorResponse, Message, PresenceEvent, ReadReceiptEvent, WsConnectionStatus } from '../types';

type MessageHandler = (message: Message) => void;
type ReadReceiptHandler = (receipt: ReadReceiptEvent) => void;
type PresenceHandler = (event: PresenceEvent) => void;
type ErrorHandler = (error: ApiErrorResponse) => void;
type StatusHandler = (status: WsConnectionStatus) => void;

class WebSocketService {
  private client: Client | null = null;
  private conversationSubs = new Map<number, StompSubscription[]>();
  private userSub: StompSubscription | null = null;
  private presenceSub: StompSubscription | null = null;
  private errorSub: StompSubscription | null = null;

  private subscribedConversationIds = new Set<number>();
  private currentUserId: number | null = null;

  private onMessageCb: MessageHandler | null = null;
  private onReadCb: ReadReceiptHandler | null = null;
  private onPresenceCb: PresenceHandler | null = null;
  private onErrorCb: ErrorHandler | null = null;
  private onStatusCb: StatusHandler | null = null;

  setHandlers(handlers: {
    onMessage?: MessageHandler;
    onRead?: ReadReceiptHandler;
    onPresence?: PresenceHandler;
    onError?: ErrorHandler;
    onStatus?: StatusHandler;
  }): void {
    this.onMessageCb = handlers.onMessage ?? null;
    this.onReadCb = handlers.onRead ?? null;
    this.onPresenceCb = handlers.onPresence ?? null;
    this.onErrorCb = handlers.onError ?? null;
    this.onStatusCb = handlers.onStatus ?? null;
  }

  connect(token: string, userId: number): void {
    if (this.client?.active && this.currentUserId === userId) {
      return;
    }

    this.disconnect();
    this.currentUserId = userId;
    this.onStatusCb?.('CONNECTING');

    const client = new Client({
      webSocketFactory: () => new SockJS(env.wsBaseUrl) as WebSocket,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        this.onStatusCb?.('CONNECTED');
        this.subscribeCoreTopics();
        this.resubscribeConversations();
      },
      onStompError: () => {
        this.onStatusCb?.('ERROR');
      },
      onWebSocketClose: () => {
        if (this.client) {
          this.onStatusCb?.('DISCONNECTED');
        }
      },
      onDisconnect: () => {
        this.onStatusCb?.('DISCONNECTED');
      },
    });

    this.client = client;
    client.activate();
  }

  disconnect(): void {
    this.conversationSubs.forEach((subs) => subs.forEach((s) => s.unsubscribe()));
    this.conversationSubs.clear();
    this.userSub?.unsubscribe();
    this.userSub = null;
    this.presenceSub?.unsubscribe();
    this.presenceSub = null;
    this.errorSub?.unsubscribe();
    this.errorSub = null;
    this.subscribedConversationIds.clear();
    this.currentUserId = null;

    if (this.client) {
      const oldClient = this.client;
      this.client = null;
      void oldClient.deactivate();
    }
    this.onStatusCb?.('DISCONNECTED');
  }

  subscribeConversation(conversationId: number): void {
    this.subscribedConversationIds.add(conversationId);
    if (!this.client?.connected || this.conversationSubs.has(conversationId)) {
      return;
    }
    this.createConversationSubscriptions(conversationId);
  }

  sendMessage(conversationId: number, content: string): boolean {
    if (!this.client?.connected) {
      return false;
    }
    this.client.publish({
      destination: '/app/chat.send',
      body: JSON.stringify({ conversationId, content }),
    });
    return true;
  }

  sendReadReceipt(conversationId: number): void {
    if (!this.client?.connected) {
      return;
    }
    this.client.publish({
      destination: '/app/chat.read',
      body: JSON.stringify({ conversationId }),
    });
  }

  private subscribeCoreTopics(): void {
    if (!this.client?.connected || !this.currentUserId) {
      return;
    }

    this.presenceSub = this.client.subscribe('/topic/presence', (frame: IMessage) => {
      const event = JSON.parse(frame.body) as PresenceEvent;
      this.onPresenceCb?.(event);
    });

    this.errorSub = this.client.subscribe('/user/queue/errors', (frame: IMessage) => {
      const error = JSON.parse(frame.body) as ApiErrorResponse;
      this.onErrorCb?.(error);
    });

    this.userSub = this.client.subscribe(`/topic/users/${this.currentUserId}/messages`, (frame: IMessage) => {
      const msg = JSON.parse(frame.body) as Message;
      this.onMessageCb?.(msg);
    });
  }

  private resubscribeConversations(): void {
    this.conversationSubs.clear();
    this.subscribedConversationIds.forEach((id) => {
      this.createConversationSubscriptions(id);
    });
  }

  private createConversationSubscriptions(conversationId: number): void {
    if (!this.client?.connected) {
      return;
    }
    const msgSub = this.client.subscribe(`/topic/conversations/${conversationId}`, (frame: IMessage) => {
      const msg = JSON.parse(frame.body) as Message;
      this.onMessageCb?.(msg);
    });
    const readSub = this.client.subscribe(`/topic/conversations/${conversationId}/read`, (frame: IMessage) => {
      const receipt = JSON.parse(frame.body) as ReadReceiptEvent;
      this.onReadCb?.(receipt);
    });
    this.conversationSubs.set(conversationId, [msgSub, readSub]);
  }
}

export const websocketService = new WebSocketService();
