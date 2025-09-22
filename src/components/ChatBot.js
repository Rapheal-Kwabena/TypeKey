import React, { useState } from 'react';

const ChatBot = ({ apiKey, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    if (!apiKey) {
      addMessage('user', input);
      addMessage('bot', "API key missing! Please contact the developer.");
      setInput('');
      return;
    }

    const userMsg = input.trim();
    addMessage('user', userMsg);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'TypeKey',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'deepseek/deepseek-r1:free',
          messages: [
            {
              role: 'system',
              content: 'You are a concise typing assistant. Provide simple, accurate word definitions with examples.',
            },
            {
              role: 'user',
              content: `Explain the meaning of the word "${userMsg}" in simple terms for beginners.`,
            },
          ],
        }),
      });

      if (!response.ok) throw new Error(`API Error: ${response.status}`);
      const data = await response.json();
      const botReply = data.choices[0]?.message?.content || "Sorry, no response.";
      addMessage('bot', botReply);
    } catch (error) {
      addMessage('bot', `Error: ${error.message}. Check key/limits (DeepSeek R1 has free rate limits).`);
    } finally {
      setLoading(false);
    }
  };

  const addMessage = (role, content) => {
    setMessages([...messages, { role, content }]);
  };

  const clearChat = () => setMessages([]);

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h3>Word Helper Bot (DeepSeek R1)</h3>
        <button onClick={onClose}>×</button>
        <button onClick={clearChat}>Clear</button>
      </div>
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <strong>{msg.role === 'user' ? 'You' : 'Bot'}:</strong> {msg.content}
          </div>
        ))}
        {loading && <div className="message bot">Thinking... ⏳</div>}
      </div>
      <div className="chat-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Ask about a word..."
        />
        <button onClick={sendMessage} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBot;