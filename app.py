import os
import logging
from flask import Flask, render_template, request, jsonify, session
from langgraph_sdk import get_sync_client
from langgraph.pregel.remote import RemoteGraph
from dotenv import load_dotenv
import uuid

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.DEBUG)

# Create Flask app
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "your-secret-key-here")

# LangGraph configuration
LANGGRAPH_URL = os.environ.get(
    "LANGGRAPH_URL",
    "https://langgraph-tool-chatbot-04cb3ec34ae652c3994fbefc44814d12.us.langgraph.app"
)
GRAPH_NAME = os.environ.get("GRAPH_NAME", "graph")


def get_or_create_thread():
    """Get existing thread from session or create a new one"""
    if 'thread_id' not in session:
        try:
            sync_client = get_sync_client(url=LANGGRAPH_URL)
            thread = sync_client.threads.create()
            session['thread_id'] = thread["thread_id"]
            app.logger.info(f"Created new thread: {session['thread_id']}")
        except Exception as e:
            app.logger.error(f"Failed to create thread: {str(e)}")
            # Fallback to a UUID if thread creation fails
            session['thread_id'] = str(uuid.uuid4())

    return session['thread_id']


@app.route('/')
def index():
    """Render the main chat interface"""
    return render_template('index.html')


@app.route('/api/chat', methods=['POST'])
def chat():
    """Handle chat messages and return bot responses"""
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({'error': 'No message provided'}), 400

        user_message = data['message'].strip()
        if not user_message:
            return jsonify({'error': 'Empty message'}), 400

        # Get or create thread for session continuity
        thread_id = get_or_create_thread()
        config = {"configurable": {"thread_id": thread_id}}

        # Create remote graph instance
        remote_graph = RemoteGraph(GRAPH_NAME, url=LANGGRAPH_URL)

        app.logger.info(f"Sending message to LangGraph: {user_message}")

        # Send message to LangGraph
        result = remote_graph.invoke(
            {
                "messages": [{
                    "role": "user",
                    "content": user_message,
                }],
            }, config)

        # Extract bot response
        if result and 'messages' in result and len(result['messages']) > 0:
            bot_message = result['messages'][-1]['content']
            app.logger.info(f"Received response from LangGraph: {bot_message}")

            return jsonify({'message': bot_message, 'thread_id': thread_id})
        else:
            app.logger.error("No valid response from LangGraph")
            return jsonify({'error': 'No response from chatbot'}), 500

    except Exception as e:
        app.logger.error(f"Error in chat endpoint: {str(e)}")
        return jsonify({'error': f'Internal server error: {str(e)}'}), 500


@app.route('/api/new-chat', methods=['POST'])
def new_chat():
    """Start a new chat session by clearing the current thread"""
    try:
        # Clear the current thread from session
        if 'thread_id' in session:
            del session['thread_id']

        # Create a new thread
        thread_id = get_or_create_thread()

        app.logger.info(f"Started new chat with thread: {thread_id}")

        return jsonify({'message': 'New chat started', 'thread_id': thread_id})

    except Exception as e:
        app.logger.error(f"Error starting new chat: {str(e)}")
        return jsonify({'error': f'Failed to start new chat: {str(e)}'}), 500


@app.route('/api/status')
def status():
    """Check the status of the chatbot service"""
    try:
        # Try to create a client to test connectivity
        sync_client = get_sync_client(url=LANGGRAPH_URL)
        return jsonify({
            'status': 'connected',
            'url': LANGGRAPH_URL,
            'graph_name': GRAPH_NAME
        })
    except Exception as e:
        app.logger.error(f"Status check failed: {str(e)}")
        return jsonify({'status': 'error', 'error': str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
