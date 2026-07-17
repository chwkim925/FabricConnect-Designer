import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Typography,
  Divider,
  Stack,
  Chip,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  IconButton,
  Drawer
} from '@mui/material';
import { Send as SendIcon, Delete as DeleteIcon, Settings as SettingsIcon, History as HistoryIcon, Close as CloseIcon } from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import {
  addMessage,
  clearConversation,
  loadConversationFromStorage,
  saveConversationToStorage,
  loadSession,
  deleteSession,
  loadSessionsFromStorage,
  saveSessionsToStorage,
  startNewSession
} from '../store/conversationSlice';
import { claudeService, Message } from '../services/claudeService';

interface TableData {
  title?: string;
  headers: string[];
  rows: string[][];
}

const extractTableData = (content: string): { tables: TableData[]; text: string } => {
  const tableRegex = /<table_data>\s*(\{[\s\S]*?\})\s*<\/table_data>/g;
  const tables: TableData[] = [];
  let text = content;

  let match;
  while ((match = tableRegex.exec(content)) !== null) {
    try {
      const tableData = JSON.parse(match[1]);
      tables.push(tableData);
    } catch (e) {
      console.error('Failed to parse table data:', e);
    }
  }

  text = text.replace(/<table_data>[\s\S]*?<\/table_data>/g, '').trim();
  return { tables, text };
};

const TableDataComponent: React.FC<{ data: TableData }> = ({ data }) => (
  <Box sx={{ my: 1.5 }}>
    {data.title && (
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
        {data.title}
      </Typography>
    )}
    <TableContainer
      sx={{
        borderRadius: '6px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        '& table': {
          borderCollapse: 'collapse'
        }
      }}
    >
      <Table size="small">
        <TableHead sx={{ backgroundColor: '#1976d2' }}>
          <TableRow>
            {data.headers.map((header, idx) => (
              <TableCell
                key={idx}
                sx={{
                  fontWeight: 700,
                  color: '#fff',
                  backgroundColor: '#1976d2',
                  padding: '12px 14px',
                  whiteSpace: 'nowrap'
                }}
              >
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.rows.map((row, rowIdx) => (
            <TableRow
              key={rowIdx}
              sx={{
                backgroundColor: rowIdx % 2 === 0 ? '#fff' : '#f5f7fa',
                '&:hover': {
                  backgroundColor: '#eff5fb'
                }
              }}
            >
              {row.map((cell, cellIdx) => (
                <TableCell
                  key={cellIdx}
                  sx={{
                    padding: '10px 14px',
                    fontSize: '0.9rem',
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    maxWidth: '250px'
                  }}
                >
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Box>
);

export const TalkToXIQ: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const storedMessages = useSelector((state: RootState) => state.conversation.messages);
  const sessions = useSelector((state: RootState) => state.conversation.sessions);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [isFirstMessage, setIsFirstMessage] = useState(true);
  const [platform, setPlatform] = useState<'ExtremePlatformONE' | 'ExtremeIQ-Controller'>('ExtremePlatformONE');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 플랫폼 정보 로드
  useEffect(() => {
    const storedPlatform = localStorage.getItem('platform') as 'ExtremePlatformONE' | 'ExtremeIQ-Controller';
    if (storedPlatform) {
      setPlatform(storedPlatform);
    }
  }, []);

  // 저장된 대화와 세션 복원
  useEffect(() => {
    dispatch(loadSessionsFromStorage());
    if (storedMessages && storedMessages.length > 0) {
      setMessages(storedMessages);
      setIsFirstMessage(false);
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    setError(null);
    const userMessage = inputValue;
    setInputValue('');

    // 첫 메시지이면 새 세션 시작
    if (isFirstMessage) {
      dispatch(startNewSession(userMessage));
      setIsFirstMessage(false);
    }

    const newUserMessage: Message = { role: 'user', content: userMessage };
    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);
    dispatch(addMessage(newUserMessage));

    setIsLoading(true);

    try {
      const response = await claudeService.chat(userMessage);
      const newAssistantMessage: Message = { role: 'assistant', content: response };
      setMessages(prev => [...prev, newAssistantMessage]);
      dispatch(addMessage(newAssistantMessage));
      dispatch(saveConversationToStorage());
      dispatch(saveSessionsToStorage());
    } catch (err: any) {
      setError(err.message || 'Failed to get response from Claude');
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('모든 대화 내용을 삭제하시겠습니까?')) {
      claudeService.clearHistory();
      setMessages([]);
      setError(null);
      dispatch(clearConversation());
      localStorage.removeItem('xiq_conversation');
    }
  };

  const handleNewConversation = () => {
    setMessages([]);
    setInputValue('');
    setError(null);
    setIsFirstMessage(true);
    dispatch(startNewSession(''));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        p: 1.5,
        gap: 1
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            🤖 {platform === 'ExtremeIQ-Controller' ? 'XIQ-C와 대화하기' : 'EP1과 대화하기'}
          </Typography>
          <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.7rem' }}>
            AI 기반 네트워크 관리 어시스턴트
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            onClick={handleNewConversation}
            variant="contained"
            size="small"
            disabled={messages.length === 0}
            sx={{ bgcolor: 'success.main', '&:hover': { bgcolor: 'success.dark' } }}
          >
            새로운 대화
          </Button>
          <Button
            startIcon={<HistoryIcon />}
            onClick={() => setHistoryDrawerOpen(true)}
            variant="outlined"
            size="small"
            disabled={sessions.length === 0}
          >
            지난 대화 보기
          </Button>
          <Button
            startIcon={<DeleteIcon />}
            onClick={handleClearHistory}
            variant="outlined"
            size="small"
            disabled={messages.length === 0}
          >
            초기화
          </Button>
        </Stack>
      </Box>

      <Divider />

      {/* Messages Area */}
      <Paper
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 1.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          bgcolor: '#f5f5f5'
        }}
      >
        {messages.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              color: 'text.secondary',
              gap: 2
            }}
          >
            <Typography variant="h6">Welcome to Talk to {platform === 'ExtremeIQ-Controller' ? 'XIQ-C' : 'EP1'}! 👋</Typography>
            <Typography variant="body2">
              Ask me anything about your network infrastructure
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Chip label="Show devices" variant="outlined" size="small" />
              <Chip label="List clients" variant="outlined" size="small" />
              <Chip label="Check alerts" variant="outlined" size="small" />
            </Stack>
            <Typography variant="caption" sx={{ mt: 2 }}>
              Examples:
              <br />
              • "Show me all connected devices"
              <br />
              • "How many clients are online?"
              <br />
              • "What alerts do we have?"
            </Typography>
          </Box>
        ) : (
          <>
            {messages.map((message, index) => (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <Paper
                  sx={{
                    maxWidth: '75%',
                    p: 2,
                    bgcolor: message.role === 'user' ? '#2196F3' : '#ffffff',
                    color: message.role === 'user' ? 'white' : 'black'
                  }}
                >
                  {message.role === 'assistant' ? (() => {
                    const { tables, text } = extractTableData(message.content);
                    return (
                      <Box>
                        {tables.map((tableData, tableIdx) => (
                          <TableDataComponent key={tableIdx} data={tableData} />
                        ))}
                        {text && (
                          <Box
                            sx={{
                              '& h1, & h2, & h3': {
                                marginTop: 1.5,
                                marginBottom: 0.75,
                                fontWeight: 600,
                                lineHeight: 1.4
                              },
                              '& h1': { fontSize: '1.3rem' },
                              '& h2': { fontSize: '1.15rem' },
                              '& h3': { fontSize: '1rem' },
                              '& p': {
                                marginTop: 1,
                                marginBottom: 1.2,
                                lineHeight: 1.8,
                                color: '#333'
                              },
                              '& ul, & ol': {
                                marginTop: 1.5,
                                marginBottom: 1.5,
                                paddingLeft: '20px',
                                lineHeight: 2.2,
                                display: 'block'
                              },
                              '& li': {
                                marginBottom: '1.5rem',
                                marginTop: '0.5rem',
                                lineHeight: 1.8,
                                display: 'list-item',
                                listStyleType: 'disc',
                                width: '100%',
                                clear: 'both',
                                paddingBottom: '0.5rem',
                                borderBottom: '1px solid #f0f0f0'
                              },
                              '& code': {
                                backgroundColor: '#f5f5f5',
                                padding: '3px 6px',
                                borderRadius: '4px',
                                fontFamily: 'monospace',
                                fontSize: '0.9em',
                                color: '#d73a49'
                              },
                              '& pre': {
                                backgroundColor: '#f5f5f5',
                                padding: '12px 14px',
                                borderRadius: '6px',
                                overflow: 'auto',
                                marginTop: 0.75,
                                marginBottom: 0.75,
                                border: '1px solid #e0e0e0',
                                lineHeight: 1.5
                              },
                              '& pre code': {
                                backgroundColor: 'transparent',
                                padding: 0,
                                color: '#333'
                              },
                              '& blockquote': {
                                borderLeft: '4px solid #1976d2',
                                paddingLeft: '12px',
                                marginLeft: 0,
                                marginTop: 0.75,
                                marginBottom: 0.75,
                                color: '#666',
                                fontStyle: 'italic'
                              },
                              '& strong': {
                                fontWeight: 700,
                                color: '#1976d2'
                              },
                              '& em': {
                                fontStyle: 'italic',
                                color: '#666'
                              }
                            }}
                          >
                            <ReactMarkdown
                              components={{
                                ul: ({ children }) => (
                                  <Box component="ul" sx={{ display: 'block', paddingLeft: '20px', margin: '0.75rem 0' }}>
                                    {children}
                                  </Box>
                                ),
                                ol: ({ children }) => (
                                  <Box component="ol" sx={{ display: 'block', paddingLeft: '20px', margin: '0.75rem 0' }}>
                                    {children}
                                  </Box>
                                ),
                                li: ({ children }) => (
                                  <Box
                                    component="li"
                                    sx={{
                                      display: 'list-item',
                                      marginBottom: '1.5rem',
                                      marginTop: '0.5rem',
                                      lineHeight: 1.8,
                                      paddingBottom: '0.5rem',
                                      borderBottom: '1px solid #f0f0f0',
                                      width: '100%',
                                      clear: 'both',
                                      breakInside: 'avoid'
                                    }}
                                  >
                                    {children}
                                  </Box>
                                )
                              }}
                            >
                              {text}
                            </ReactMarkdown>
                          </Box>
                        )}
                      </Box>
                    );
                  })() : (
                    <Typography variant="body2">{message.content}</Typography>
                  )}
                </Paper>
              </Box>
            ))}
            {isLoading && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="textSecondary">
                    Thinking...
                  </Typography>
                </Box>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </Paper>

      {/* Error Alert */}
      {error && <Alert severity="error">{error}</Alert>}

      {/* Input Area */}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          placeholder="질문 입력..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading}
          multiline
          maxRows={3}
          minRows={1}
          size="small"
        />
        <Button
          variant="contained"
          endIcon={isLoading ? <CircularProgress size={16} /> : <SendIcon />}
          onClick={handleSendMessage}
          disabled={isLoading || !inputValue.trim()}
          sx={{ minWidth: '80px' }}
          size="small"
        >
          전송
        </Button>
      </Box>

      {/* History Drawer */}
      <Drawer
        anchor="right"
        open={historyDrawerOpen}
        onClose={() => setHistoryDrawerOpen(false)}
        PaperProps={{
          sx: { width: 350 }
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              지난 대화 목록
            </Typography>
            <IconButton size="small" onClick={() => setHistoryDrawerOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Divider sx={{ mb: 2 }} />

          {sessions.length === 0 ? (
            <Typography color="textSecondary" sx={{ textAlign: 'center', mt: 4 }}>
              저장된 대화가 없습니다
            </Typography>
          ) : (
            <List sx={{ flex: 1, overflow: 'auto' }}>
              {sessions.map((session) => (
                <Paper
                  key={session.id}
                  sx={{
                    mb: 1,
                    p: 0,
                    border: '1px solid',
                    borderColor: 'divider',
                    '&:hover': {
                      bgcolor: 'action.hover'
                    }
                  }}
                >
                  <ListItemButton
                    onClick={() => {
                      dispatch(loadSession(session.id));
                      setMessages(session.messages as any);
                      setIsFirstMessage(false);
                      setHistoryDrawerOpen(false);
                    }}
                    sx={{ py: 1.5 }}
                  >
                    <ListItemText
                      primary={session.title}
                      secondary={
                        <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                          <Typography variant="caption" color="textSecondary">
                            시작: {new Date(session.startTime).toLocaleString('ko-KR')}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            마지막: {new Date(session.lastTime).toLocaleString('ko-KR')}
                          </Typography>
                        </Stack>
                      }
                      primaryTypographyProps={{ variant: 'body2', sx: { fontWeight: 500 } }}
                    />
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm('이 대화를 삭제하시겠습니까?')) {
                          dispatch(deleteSession(session.id));
                          dispatch(saveSessionsToStorage());
                        }
                      }}
                      sx={{ ml: 1 }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </ListItemButton>
                </Paper>
              ))}
            </List>
          )}
        </Box>
      </Drawer>
    </Box>
  );
};
