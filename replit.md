# Overview

This is a LangGraph-powered chatbot application built with Flask. The system provides a web-based chat interface that connects to a remote LangGraph deployment for AI-powered conversations. Users can engage in persistent conversations with memory across sessions, with support for new chat sessions and real-time messaging.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend uses a traditional server-rendered approach with Flask templates and vanilla JavaScript:
- **Template Engine**: Jinja2 templates for server-side rendering
- **UI Framework**: Bootstrap with dark theme for responsive design
- **JavaScript**: Vanilla JS with class-based architecture for chat functionality
- **Styling**: Custom CSS with Bootstrap integration for chat-specific components

## Backend Architecture
The backend follows a simple Flask application pattern:
- **Web Framework**: Flask with session-based state management
- **Session Management**: Flask sessions for thread persistence across requests
- **API Design**: RESTful endpoints for chat interactions
- **Error Handling**: Comprehensive logging and fallback mechanisms

## Conversation Management
The system implements persistent conversation threads:
- **Thread Creation**: Automatic thread creation via LangGraph SDK
- **Session Persistence**: Thread IDs stored in Flask sessions
- **Memory**: Conversation history maintained by remote LangGraph service
- **Fallback Strategy**: UUID generation when thread creation fails

## Remote Graph Integration
The architecture leverages LangGraph's remote execution capabilities:
- **Client SDK**: LangGraph SDK for synchronous operations
- **Remote Execution**: All AI processing handled by remote LangGraph deployment
- **Configuration**: Environment-based configuration for graph URL and naming
- **Thread Management**: Remote thread lifecycle management

# External Dependencies

## LangGraph Platform
- **Service**: Remote LangGraph deployment at langgraph.app domain
- **Purpose**: AI conversation processing and memory management
- **Integration**: langgraph-sdk for client-server communication
- **Configuration**: Environment-configurable URL and graph naming

## Frontend Libraries
- **Bootstrap**: UI framework with dark theme variant from cdn.replit.com
- **Font Awesome**: Icon library for UI elements
- **CDN Delivery**: External CDN resources for frontend dependencies

## Development Tools
- **Environment Management**: python-dotenv for configuration
- **Logging**: Python's built-in logging for debugging and monitoring

## Session Storage
- **Flask Sessions**: Built-in Flask session management for thread persistence
- **Secret Key**: Environment-configurable session security