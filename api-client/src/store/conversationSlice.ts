import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ConversationSession {
  id: string;
  title: string;
  startTime: string;
  lastTime: string;
  messages: ConversationMessage[];
}

interface ConversationState {
  messages: ConversationMessage[];
  sessions: ConversationSession[];
  currentSessionId: string | null;
}

const generateSessionTitle = (firstMessage: string): string => {
  const title = firstMessage.substring(0, 50).trim();
  return title.length > 0 ? title : 'New Conversation';
};

const initialState: ConversationState = {
  messages: [],
  sessions: [],
  currentSessionId: null
};

const conversationSlice = createSlice({
  name: 'conversation',
  initialState,
  reducers: {
    startNewSession: (state, action: PayloadAction<string>) => {
      const now = new Date().toISOString();
      const newSession: ConversationSession = {
        id: `session_${Date.now()}`,
        title: generateSessionTitle(action.payload),
        startTime: now,
        lastTime: now,
        messages: [{
          role: 'user',
          content: action.payload,
          timestamp: now
        }]
      };
      state.sessions.unshift(newSession);
      state.messages = newSession.messages;
      state.currentSessionId = newSession.id;
    },
    addMessage: (state, action: PayloadAction<Omit<ConversationMessage, 'timestamp'>>) => {
      const message: ConversationMessage = {
        ...action.payload,
        timestamp: new Date().toISOString()
      };
      state.messages.push(message);

      // Update current session
      if (state.currentSessionId) {
        const session = state.sessions.find(s => s.id === state.currentSessionId);
        if (session) {
          session.messages.push(message);
          session.lastTime = message.timestamp;
        }
      }
    },
    clearConversation: (state) => {
      state.messages = [];
      state.currentSessionId = null;
    },
    loadSession: (state, action: PayloadAction<string>) => {
      const session = state.sessions.find(s => s.id === action.payload);
      if (session) {
        state.messages = session.messages;
        state.currentSessionId = session.id;
      }
    },
    deleteSession: (state, action: PayloadAction<string>) => {
      state.sessions = state.sessions.filter(s => s.id !== action.payload);
      if (state.currentSessionId === action.payload) {
        state.messages = [];
        state.currentSessionId = null;
      }
    },
    loadConversation: (state, action: PayloadAction<ConversationMessage[]>) => {
      state.messages = action.payload;
    },
    loadConversationFromStorage: (state) => {
      const stored = localStorage.getItem('xiq_conversation');
      if (stored) {
        try {
          state.messages = JSON.parse(stored);
        } catch (error) {
          console.error('Failed to load conversation from storage', error);
        }
      }
    },
    loadSessionsFromStorage: (state) => {
      const stored = localStorage.getItem('xiq_sessions');
      if (stored) {
        try {
          state.sessions = JSON.parse(stored);
        } catch (error) {
          console.error('Failed to load sessions from storage', error);
        }
      }
    },
    saveConversationToStorage: (state) => {
      localStorage.setItem('xiq_conversation', JSON.stringify(state.messages));
    },
    saveSessionsToStorage: (state) => {
      localStorage.setItem('xiq_sessions', JSON.stringify(state.sessions));
    }
  }
});

export const {
  startNewSession,
  addMessage,
  clearConversation,
  loadSession,
  deleteSession,
  loadConversation,
  loadConversationFromStorage,
  loadSessionsFromStorage,
  saveConversationToStorage,
  saveSessionsToStorage
} = conversationSlice.actions;
export default conversationSlice.reducer;
