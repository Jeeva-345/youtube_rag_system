import { useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { askQuestion as askQuestionApi } from '../services/api';

export default function useChat() {
  const { state, dispatch } = useApp();

  const sendMessage = useCallback(async (question) => {
    if (!state.currentVideo?.videoId) {
      dispatch({ type: 'SET_ERROR', payload: 'No video selected' });
      return;
    }

    // Add user message immediately
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        _id: `temp_${Date.now()}`,
        role: 'user',
        content: question,
        sources: [],
        createdAt: new Date().toISOString(),
      },
    });

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const res = await askQuestionApi(
        state.currentVideo.videoId,
        question,
        state.settings.topK,
        state.chatSession
      );

      const data = res.data.data;

      // Update session ID if this was the first message
      if (!state.chatSession && data.sessionId) {
        dispatch({ type: 'SET_CHAT_SESSION', payload: data.sessionId });
      }

      // Add assistant message
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          _id: data.assistantMessage._id,
          role: 'assistant',
          content: data.answer,
          sources: data.sources || [],
          createdAt: data.assistantMessage.createdAt,
        },
      });

      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Failed to get answer';

      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          _id: `error_${Date.now()}`,
          role: 'assistant',
          content: `⚠️ Error: ${message}`,
          sources: [],
          createdAt: new Date().toISOString(),
        },
      });

      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.currentVideo, state.chatSession, state.settings.topK, dispatch]);

  const clearChat = useCallback(() => {
    dispatch({ type: 'RESET_CHAT' });
  }, [dispatch]);

  return { sendMessage, clearChat };
}
