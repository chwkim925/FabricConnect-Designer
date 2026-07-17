import React, { useState, useEffect } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Collapse,
  Divider,
  Menu,
  MenuItem,
  Avatar
} from '@mui/material';
import { Menu as MenuIcon, ExpandLess, ExpandMore, Logout as LogoutIcon, SmartToy as SmartToyIcon } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { logout } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';
import { ENDPOINT_CATEGORIES, getEndpointsByCategory } from '../constants/apiSchema';
import { XIIQC_ENDPOINT_CATEGORIES, getXIIQCEndpointsByCategory } from '../constants/xiiqcSchema';
import { RequestBuilder } from '../components/RequestPanel/RequestBuilder';
import { ResponsePanel } from '../components/ResponsePanel/ResponsePanel';
import { TalkToXIQ } from './TalkToXIQ';
import { ExtremeLogo } from '../components/Common/ExtremeLogo';

const DEFAULT_DRAWER_WIDTH = 280;

export const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedEndpoint, setSelectedEndpoint] = useState<string | null>(null);
  const [platform, setPlatform] = useState<'ExtremePlatformONE' | 'ExtremeIQ-Controller'>('ExtremePlatformONE');

  // 플랫폼에 따라 카테고리 선택
  const categories = platform === 'ExtremeIQ-Controller' ? XIIQC_ENDPOINT_CATEGORIES : ENDPOINT_CATEGORIES;
  const getEndpointsByCurrentCategory = platform === 'ExtremeIQ-Controller' ? getXIIQCEndpointsByCategory : getEndpointsByCategory;

  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(categories.slice(0, 1)));
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentPage, setCurrentPage] = useState<'api-explorer' | 'talk-to-xiq'>('api-explorer');
  const [drawerWidth, setDrawerWidth] = useState(DEFAULT_DRAWER_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const [chatPanelHeight, setChatPanelHeight] = useState(60);
  const [isHeightResizing, setIsHeightResizing] = useState(false);
  const [requestPanelWidth, setRequestPanelWidth] = useState(50);
  const [isRequestPanelResizing, setIsRequestPanelResizing] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleCategoryClick = (category: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const handleEndpointClick = (endpoint: string) => {
    setCurrentPage('api-explorer');
    setSelectedEndpoint(endpoint);
  };

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleUserMenuClose();

    // Clear all authentication-related localStorage
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('controllerToken');
    localStorage.removeItem('controllerTokenExpiresIn');
    localStorage.removeItem('controllerTokenTimestamp');
    localStorage.removeItem('platform');
    localStorage.removeItem('controllerIp');
    localStorage.removeItem('auth');

    // Clear conversation history and sessions
    localStorage.removeItem('persist:conversation');
    localStorage.removeItem('conversation');

    console.log('🔓 Logged out and cleared:');
    console.log('  ✓ Authentication tokens');
    console.log('  ✓ Platform information');
    console.log('  ✓ Conversation history');
    console.log('  ✓ Session data');

    dispatch(logout());
    navigate('/login');
  };

  // 마우스 드래그로 사이드바 크기 조절
  const handleMouseDown = () => {
    setIsResizing(true);
  };

  const handleHeightMouseDown = () => {
    setIsHeightResizing(true);
  };

  const handleRequestPanelMouseDown = () => {
    setIsRequestPanelResizing(true);
  };

  // 플랫폼 정보 로드
  useEffect(() => {
    const storedPlatform = localStorage.getItem('platform') as 'ExtremePlatformONE' | 'ExtremeIQ-Controller';
    if (storedPlatform) {
      setPlatform(storedPlatform);
    }
  }, []);

  useEffect(() => {
    const handleMouseUp = () => {
      setIsResizing(false);
      setIsHeightResizing(false);
      setIsRequestPanelResizing(false);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isResizing) {
        const newWidth = e.clientX;
        if (newWidth > 200 && newWidth < 600) {
          setDrawerWidth(newWidth);
        }
      }
      if (isHeightResizing) {
        const chatPanel = document.querySelector('[data-chat-panel]') as HTMLElement;
        if (chatPanel) {
          const rect = chatPanel.parentElement?.getBoundingClientRect();
          if (rect) {
            const newHeight = e.clientY - rect.top;
            if (newHeight > 40 && newHeight < 300) {
              setChatPanelHeight(newHeight);
            }
          }
        }
      }
      if (isRequestPanelResizing) {
        const mainContent = document.querySelector('[data-main-content]') as HTMLElement;
        if (mainContent) {
          const rect = mainContent.getBoundingClientRect();
          const newWidth = ((e.clientX - rect.left) / rect.width) * 100;
          if (newWidth > 20 && newWidth < 80) {
            setRequestPanelWidth(newWidth);
          }
        }
      }
    };

    if (isResizing || isHeightResizing || isRequestPanelResizing) {
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isResizing, isHeightResizing, isRequestPanelResizing]);

  const drawerContent = (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          Navigation
        </Typography>
      </Box>
      <Divider />

      {/* Talk to XIQ Menu Section */}
      <Box
        data-chat-panel
        sx={{
          height: `${chatPanelHeight}px`,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <ListItemButton
          onClick={() => setCurrentPage('talk-to-xiq')}
          sx={{
            backgroundColor: currentPage === 'talk-to-xiq' ? 'primary.light' : 'transparent',
            '&:hover': { backgroundColor: 'action.hover' },
            py: 0.5,
            minHeight: 'auto'
          }}
        >
          <SmartToyIcon sx={{ mr: 1, fontSize: '1.1rem' }} />
          <ListItemText
            primary={platform === 'ExtremeIQ-Controller' ? 'XIQ-C와 대화하기' : 'EP1과 대화하기'}
            primaryTypographyProps={{ variant: 'body2', fontSize: '0.9rem' }}
          />
        </ListItemButton>
      </Box>

      {/* Height Resizer */}
      <Box
        onMouseDown={handleHeightMouseDown}
        sx={{
          height: '4px',
          cursor: 'row-resize',
          backgroundColor: isHeightResizing ? 'primary.main' : 'transparent',
          '&:hover': {
            backgroundColor: 'primary.light'
          },
          transition: 'all 0.2s ease'
        }}
      />

      <Divider sx={{ my: 0 }} />

      <Box sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          API Endpoints
        </Typography>
      </Box>
      <Divider />
      <List sx={{ flex: 1, overflow: 'auto' }}>
        {categories.map((category) => (
          <React.Fragment key={category}>
            <ListItemButton
              onClick={() => handleCategoryClick(category)}
              sx={{
                backgroundColor: expandedCategories.has(category) ? 'action.hover' : 'transparent'
              }}
            >
              <ListItemText primary={category} />
              {expandedCategories.has(category) ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>
            <Collapse in={expandedCategories.has(category)} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {getEndpointsByCurrentCategory(category).map(({ endpoint }) => (
                  <ListItem
                    key={endpoint}
                    disablePadding
                    onClick={() => handleEndpointClick(endpoint)}
                  >
                    <ListItemButton
                      sx={{
                        pl: 4,
                        backgroundColor: selectedEndpoint === endpoint ? 'primary.light' : 'transparent',
                        '&:hover': {
                          backgroundColor: 'action.hover'
                        }
                      }}
                    >
                      <ListItemText
                        primary={endpoint}
                        primaryTypographyProps={{
                          variant: 'body2',
                          sx: { fontSize: '0.85rem' }
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Collapse>
          </React.Fragment>
        ))}
      </List>

      {/* Resizer */}
      <Box
        onMouseDown={handleMouseDown}
        sx={{
          position: 'absolute',
          right: 0,
          top: 0,
          height: '100%',
          width: '4px',
          cursor: 'col-resize',
          backgroundColor: isResizing ? 'primary.main' : 'transparent',
          '&:hover': {
            backgroundColor: 'primary.light'
          },
          transition: 'all 0.2s ease'
        }}
      />
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      {/* App Bar */}
      <AppBar position="fixed" sx={{ zIndex: 1201 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          {/* Logo and Title in AppBar */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Box sx={{ width: 120, height: 40, flexShrink: 0, display: 'flex', alignItems: 'center' }}>
              <ExtremeLogo size="small" variant="full" />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'white', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>
              Wireless API Client
            </Typography>
          </Box>

          {/* Spacer to push user info to the right */}
          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2">{user?.username}</Typography>
            <IconButton onClick={handleUserMenuOpen}>
              <Avatar sx={{ width: 32, height: 32 }}>
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleUserMenuClose}
            >
              <MenuItem onClick={handleLogout}>
                <LogoutIcon sx={{ mr: 1 }} />
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar - Desktop */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            mt: '64px',
            height: 'calc(100vh - 64px)',
            overflow: 'hidden',
            transition: isResizing ? 'none' : 'width 0.3s ease'
          }
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Sidebar - Mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            mt: '64px'
          }
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          mt: '64px'
        }}
        data-main-content
      >
        {currentPage === 'talk-to-xiq' ? (
          <TalkToXIQ />
        ) : (
          <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', gap: 0, p: 1 }}>
            {/* Request Panel */}
            <Box sx={{ width: `${requestPanelWidth}%`, overflow: 'auto', minWidth: 0 }}>
              {selectedEndpoint ? (
                <RequestBuilder endpoint={selectedEndpoint} />
              ) : (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    color: 'text.secondary'
                  }}
                >
                  <Typography>Select an endpoint to get started</Typography>
                </Box>
              )}
            </Box>

            {/* Resizer */}
            <Box
              onMouseDown={handleRequestPanelMouseDown}
              sx={{
                width: '4px',
                cursor: 'col-resize',
                backgroundColor: isRequestPanelResizing ? 'primary.main' : 'transparent',
                '&:hover': {
                  backgroundColor: 'primary.light'
                },
                transition: 'all 0.2s ease',
                mx: 0.5
              }}
            />

            {/* Response Panel */}
            <Box sx={{ width: `${100 - requestPanelWidth}%`, overflow: 'auto', minWidth: 0 }}>
              <ResponsePanel />
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};
