# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a D&D 5e Character Generator - a Progressive Web App (PWA) built with Vite and vanilla JavaScript. The application generates D&D 5th Edition characters using AI assistance from a local Ollama instance.

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Architecture

### Core Structure
- **Frontend**: Vanilla JavaScript ES modules with Vite as build tool
- **AI Integration**: Uses Ollama API (localhost:11434) with llama2:7b model
- **PWA**: Configured with vite-plugin-pwa for offline functionality
- **Styling**: CSS custom properties with dark/light mode support

### Key Files
- `src/main.js` - Main application logic, form handling, and Ollama API integration
- `src/style.css` - Complete styling with CSS custom properties and responsive design
- `vite.config.js` - Vite configuration with PWA plugin setup
- `index.html` - HTML entry point with PWA manifest

### Application Flow
1. User selects race, class, and alignment from dropdowns
2. Form submission triggers `generateCharacter()` function
3. API call to Ollama with structured D&D 5e character generation prompt
4. Response displays formatted character sheet with stats, equipment, and background

### External Dependencies
- **Ollama**: Must be running on localhost:11434 with llama2:7b model
- **Service Worker**: Auto-registers for PWA functionality
- **Workbox**: Handles caching strategies for offline use

### Error Handling
- Network failures show user-friendly error messages
- Includes troubleshooting guidance for Ollama setup
- Loading states with spinner during character generation

### Responsive Design
- Mobile-first approach with breakpoints at 768px
- Dark mode default with light mode media query support
- PWA-optimized with proper manifest and icons