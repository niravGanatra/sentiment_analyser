// src/components/Navbar.jsx
import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  InputBase,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Tooltip,
  Button,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Divider,
} from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import { Link, useLocation } from 'react-router-dom';
import SearchIcon from '@mui/icons-material/Search';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MenuIcon from '@mui/icons-material/Menu';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const NavLink = styled(Link, {
  shouldForwardProp: (p) => p !== 'active',
})(({ theme, active }) => ({
  position: 'relative',
  marginRight: theme.spacing(3),
  textDecoration: 'none',
  color: 'rgba(255,255,255,0.9)',
  fontWeight: active ? 600 : 500,
  paddingBottom: 6,
  fontSize: 14,
  '&:hover': {
    color: '#fff',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 3,
    width: active ? '100%' : 0,
    background: theme.palette.secondary.main,
    borderRadius: 2,
    transition: 'width .25s ease',
  },
}));

const SearchForm = styled('form')(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  backgroundColor: alpha(theme.palette.common.white, 0.08),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.15),
  },
  borderRadius: theme.shape.borderRadius,
  padding: '4px 8px',
  minWidth: 200,
  maxWidth: 450,
  flexGrow: 1,
  gap: theme.spacing(1),
}));

const StyledInput = styled(InputBase)(({ theme }) => ({
  flex: 1,
  color: 'inherit',
  fontSize: 14,
  '& .MuiInputBase-input': {
    padding: theme.spacing(0.5, 1),
  },
  '& .MuiInputBase-input::placeholder': {
    opacity: 0.75,
    color: '#e1e8ff',
  },
}));

export default function Navbar({ onSearch, onToggleTheme, mode }) {
  const location = useLocation();
  const [anchorElUser, setAnchorElUser] = useState(null);
  const [anchorElNotif, setAnchorElNotif] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const handleUserOpen = (e) => setAnchorElUser(e.currentTarget);
  const handleUserClose = () => setAnchorElUser(null);
  const handleNotifOpen = (e) => setAnchorElNotif(e.currentTarget);
  const handleNotifClose = () => setAnchorElNotif(null);
  const toggleMobile = () => setMobileOpen((o) => !o);

  const submitSearch = (e) => {
    e.preventDefault();
    const trimmed = searchText.trim();
    if (!trimmed) return;
    if (onSearch) onSearch(trimmed);
  };

  const navItems = [
    { label: 'Dashboard', to: '/' },
    { label: 'News Sentiment', to: '/news' },
    { label: 'Text Analysis', to: '/text' }
  ];

  return (
    <>
      <AppBar position="sticky" elevation={3} sx={{ background: 'rgba(33, 43, 54, 0.95)' }}>
        <Toolbar
          sx={{
            flexWrap: 'wrap',
            gap: 1,
            minHeight: 56,
            alignItems: 'center',
            px: { xs: 1, md: 2 },
          }}
        >
          <IconButton
            edge="start"
            size="small"
            onClick={toggleMobile}
            sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: 1, color: '#fff' }}
            aria-label="open menu"
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            noWrap
            component={Link}
            to="/"
            sx={{
              mr: 2,
              color: '#fff',
              textDecoration: 'none',
              fontWeight: 700,
              letterSpacing: 0.5,
              fontSize: 18,
            }}
          >
            SentimentApp
          </Typography>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', flexGrow: 1 }}>
            {navItems.map((item) => (
              <NavLink
                to={item.to}
                key={item.to}
                active={location.pathname === item.to || location.pathname.startsWith(item.to + '/')}
              >
                {item.label}
              </NavLink>
            ))}
          </Box>

          {/* <Box sx={{ flexGrow: 1, minWidth: 160, maxWidth: 450 }}>
            <SearchForm onSubmit={submitSearch}>
              <SearchIcon fontSize="small" sx={{ color: 'rgba(255,255,255,0.7)' }} />
              <StyledInput
                placeholder="Search keyword..."
                inputProps={{ 'aria-label': 'search' }}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitSearch(e);
                }}
              />
              <Button
                variant="contained"
                size="small"
                type="submit"
                disabled={!searchText.trim()}
                sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
              >
                Search
              </Button>
            </SearchForm>
          </Box> */}

          <Box sx={{ flexGrow: 0.3 }} />

          <IconButton size="small" onClick={handleNotifOpen} sx={{ mr: 1, color: '#fff' }} aria-label="notifications">
            <Badge badgeContent={3} color="error" overlap="circular">
              <NotificationsIcon />
            </Badge>
          </IconButton>
          <Menu
            anchorEl={anchorElNotif}
            open={Boolean(anchorElNotif)}
            onClose={handleNotifClose}
            PaperProps={{ sx: { minWidth: 220 } }}
          >
            <MenuItem onClick={handleNotifClose}>New sentiment trend detected</MenuItem>
            <MenuItem onClick={handleNotifClose}>Keyword “AI” spiked positive</MenuItem>
            <MenuItem onClick={handleNotifClose}>3 articles updated</MenuItem>
          </Menu>

          <Box>
            <Tooltip title="Account">
              <IconButton onClick={handleUserOpen} size="small" sx={{ color: '#fff', ml: 1 }}>
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>N</Avatar>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={anchorElUser}
              open={Boolean(anchorElUser)}
              onClose={handleUserClose}
              PaperProps={{ sx: { minWidth: 160 } }}
            >
              <MenuItem onClick={handleUserClose}>Profile</MenuItem>
              <MenuItem onClick={handleUserClose}>Settings</MenuItem>
              <Divider sx={{ my: 0.5 }} />
              <MenuItem onClick={handleUserClose}>Logout</MenuItem>
            </Menu>
          </Box>

          <Box sx={{ display: { xs: 'inline-flex', md: 'none' }, ml: 1 }}>
            <IconButton size="small" sx={{ color: '#fff' }}>
              <MoreVertIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={mobileOpen} onClose={toggleMobile}>
        <Box sx={{ width: 260, p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              SentimentApp
            </Typography>
            <IconButton size="small" onClick={toggleMobile}>
              <MoreVertIcon />
            </IconButton>
          </Box>
          <Divider />
          <List>
            {navItems.map((item) => (
              <ListItemButton
                component={Link}
                to={item.to}
                key={item.to}
                selected={location.pathname === item.to || location.pathname.startsWith(item.to + '/')}
                onClick={() => setMobileOpen(false)}
              >
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
}
