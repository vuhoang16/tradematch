import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../constants';

let socket: Socket | null = null;
let currentToken: string | null = null;

export function getSocket(): Socket | null {
  return socket;
}

export function connectSocket(token: string): Socket {
  if (socket && socket.connected && currentToken === token) {
    return socket;
  }

  if (socket) {
    socket.disconnect();
  }

  currentToken = token;

  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
    timeout: 10000,
  });

  socket.on('connect', () => {
    console.log('[Socket] Connected:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('[Socket] Disconnected:', reason);
  });

  socket.on('connect_error', (err) => {
    console.error('[Socket] Connection error:', err.message);
  });

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
    currentToken = null;
  }
}

export function joinRoom(roomId: string): void {
  if (socket?.connected) {
    socket.emit('join_room', { roomId });
  }
}

export function leaveRoom(roomId: string): void {
  if (socket?.connected) {
    socket.emit('leave_room', { roomId });
  }
}

// Hook: subscribe to a socket event, auto-cleanup on unmount
export function useSocketEvent<T = unknown>(
  event: string,
  handler: (data: T) => void,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const currentSocket = getSocket();
    if (!currentSocket) return;

    const stableHandler = (data: T) => {
      handlerRef.current(data);
    };

    currentSocket.on(event, stableHandler);

    return () => {
      currentSocket.off(event, stableHandler);
    };
  }, [event]);
}

// Hook: join a socket room on mount, leave on unmount
export function useSocketRoom(roomId: string | null): void {
  useEffect(() => {
    if (!roomId) return;

    joinRoom(roomId);

    return () => {
      leaveRoom(roomId);
    };
  }, [roomId]);
}
