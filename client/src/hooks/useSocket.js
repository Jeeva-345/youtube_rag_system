import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useApp } from '../context/AppContext';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export default function useSocket() {
  const { dispatch } = useApp();
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to Socket.io server
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('🔌 Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });

    // Pipeline progress events
    socket.on('pipeline:step', (data) => {
      dispatch({ type: 'UPDATE_PIPELINE_STEP', payload: data });
    });

    socket.on('pipeline:done', (data) => {
      dispatch({ type: 'SET_PROCESSING', payload: false });
      // Video info will be updated via the API response
    });

    socket.on('pipeline:error', (data) => {
      dispatch({ type: 'SET_PROCESSING', payload: false });
      dispatch({ type: 'SET_ERROR', payload: data.message });
    });

    return () => {
      socket.disconnect();
    };
  }, [dispatch]);

  return socketRef.current;
}
