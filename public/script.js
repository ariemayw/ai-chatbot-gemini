const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Keep track of the conversation history for the API payload
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add the user's message to the chat box
  appendMessage('user', userMessage);
  input.value = '';

  // Add the user message to history
  conversationHistory.push({ role: 'user', text: userMessage });

  // 2. Show a temporary "Thinking..." bot message
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  // 3. Send the user's message as a POST request to /api/chat
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    if (!response.ok) {
      throw new Error('Failed to get response from server.');
    }

    const data = await response.json();

    if (data && data.result) {
      // 4. Replace the "Thinking..." message with the AI's reply
      thinkingMessageElement.innerHTML = formatMarkdown(data.result);

      // Add the AI's reply to history
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      throw new Error('Sorry, no response received.');
    }
  } catch (error) {
    console.error('Error in chat request:', error);

    // 5. If an error occurs or no result is received, show the error message
    thinkingMessageElement.textContent = error.message;

    // Style the message visually as an error
    thinkingMessageElement.style.backgroundColor = '#f8d7da';
    thinkingMessageElement.style.color = '#721c24';
    thinkingMessageElement.style.border = '1px solid #f5c6cb';

    // Remove the last user message from conversation history so they can retry
    conversationHistory.pop();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  if (sender === 'bot') {
    msg.innerHTML = formatMarkdown(text);
  } else {
    msg.textContent = text;
  }

  // Dynamic style adjustments to ensure proper rendering with floats
  msg.style.clear = 'both';

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

// Simple function to format basic Markdown syntax to HTML
function formatMarkdown(text) {
  if (!text) return '';

  // Escape HTML tags to prevent XSS vulnerability
  let escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Convert Code Blocks (```code```)
  escaped = escaped.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

  // Convert Inline Code (`code`)
  escaped = escaped.replace(/`(.*?)`/g, '<code>$1</code>');

  // Convert Bold (**text**)
  escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Convert Italic (*text*)
  escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Convert Bullet List Items (lines starting with * or - followed by space)
  escaped = escaped.replace(/^\s*[\*\-]\s+(.+)$/gm, '<li>$1</li>');

  // Convert line breaks to <br> tags
  escaped = escaped.replace(/\n/g, '<br>');

  return escaped;
}


