import { createContext, useContext, useReducer } from 'react';

const AppContext = createContext(null);

const initialState = {
  currentVideo: null,          // { videoId, title, url, duration, chunks, language, thumbnail }
  chatSession: null,           // current session ID
  messages: [],                // chat history
  isProcessing: false,         // video indexing in progress
  pipelineSteps: [
    { step: 1, label: 'Downloading audio', status: 'pending' },
    { step: 2, label: 'Transcribing audio', status: 'pending' },
    { step: 3, label: 'Chunking transcript', status: 'pending' },
    { step: 4, label: 'Embedding & indexing', status: 'pending' },
  ],
  videos: [],                  // all indexed videos
  isLoading: false,            // chat loading state
  error: null,                 // global error
  settings: {
    topK: 3,
    whisperModel: 'base',
    chunkWindow: 60,
    llmBackend: 'groq',
  },
  sidebarOpen: true,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_CURRENT_VIDEO':
      return { ...state, currentVideo: action.payload, error: null };

    case 'SET_PROCESSING':
      return {
        ...state,
        isProcessing: action.payload,
        ...(action.payload ? {
          pipelineSteps: initialState.pipelineSteps.map(s => ({ ...s, status: 'pending' })),
        } : {}),
      };

    case 'UPDATE_PIPELINE_STEP':
      return {
        ...state,
        pipelineSteps: state.pipelineSteps.map(s =>
          s.step === action.payload.step
            ? { ...s, status: action.payload.status }
            : s
        ),
      };

    case 'RESET_PIPELINE':
      return {
        ...state,
        pipelineSteps: initialState.pipelineSteps.map(s => ({ ...s, status: 'pending' })),
      };

    case 'SET_CHAT_SESSION':
      return { ...state, chatSession: action.payload };

    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };

    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };

    case 'SET_VIDEOS':
      return { ...state, videos: action.payload };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };

    case 'RESET_CHAT':
      return {
        ...state,
        messages: [],
        chatSession: null,
      };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
