import { useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { processVideo as processVideoApi, getVideos } from '../services/api';

export default function useVideoProcess() {
  const { state, dispatch } = useApp();

  const loadVideos = useCallback(async () => {
    try {
      const res = await getVideos();
      dispatch({ type: 'SET_VIDEOS', payload: res.data.data });
    } catch (err) {
      console.error('Failed to load videos:', err);
    }
  }, [dispatch]);

  const processVideo = useCallback(async (url) => {
    dispatch({ type: 'SET_PROCESSING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });
    dispatch({ type: 'RESET_CHAT' });

    try {
      const res = await processVideoApi(url, state.settings);
      const video = res.data.data;

      dispatch({
        type: 'SET_CURRENT_VIDEO',
        payload: {
          videoId: video.videoId,
          title: video.title,
          url: video.url,
          duration: video.duration,
          chunks: video.totalChunks,
          language: video.language,
          thumbnail: video.thumbnail,
        },
      });

      dispatch({ type: 'SET_PROCESSING', payload: false });

      // Refresh video list
      await loadVideos();

      return video;
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Failed to process video';

      dispatch({ type: 'SET_ERROR', payload: message });
      dispatch({ type: 'SET_PROCESSING', payload: false });
      throw err;
    }
  }, [state.settings, dispatch, loadVideos]);

  return { processVideo, loadVideos };
}
