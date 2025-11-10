import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import SEO from '../components/SEO';
import CharacterPreview from '../components/CharacterPreview';
import CharacterGallery from '../components/CharacterGallery';
import { getCharacterFromLocalStorage, saveCharacterToLocalStorage, saveAllCharactersToLocalStorage, getAllCharactersFromLocalStorage } from '../utils/character-utils';
import axios from 'axios';

export default function Chat() {
  const [character, setCharacter] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [spotlight, setSpotlight] = useState(null);
  const messagesEndRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const char = getCharacterFromLocalStorage();
    if (!char) {
      router.push('/character-select');
      return;
    }
    setCharacter(char);
    
    if (char.first_mes) {
      setMessages([{ role: 'assistant', content: char.first_mes }]);
    }
  }, [router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const showSpotlight = (message, type = 'info') => {
    setSpotlight({ message, type });
    setTimeout(() => setSpotlight(null), 5000);
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('/.netlify/functions/grok-chat', {
        messages: newMessages,
        character: character
      });

      const assistantMessage = {
        role: 'assistant',
        content: response.data.message
      };

      setMessages([...newMessages, assistantMessage]);
      showSpotlight('Message sent successfully', 'success');
    } catch (error) {
      console.error('Error sending message:', error);
      showSpotlight(error.response?.data?.error || 'Failed to send message', 'error');
      
      setMessages([...newMessages, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleUpdateCharacter = (updatedChar) => {
    setCharacter(updatedChar);
    saveCharacterToLocalStorage(updatedChar);
    
    const allChars = getAllCharactersFromLocalStorage();
    const index = allChars.findIndex(c => c.name === character.name);
    if (index !== -1) {
      allChars[index] = updatedChar;
      saveAllCharactersToLocalStorage(allChars);
    }
    
    showSpotlight('Character updated successfully', 'success');
  };

  const handleRegenerate = async () => {
    if (messages.length < 2 || loading) return;

    const messagesWithoutLast = messages.slice(0, -1);
    setMessages(messagesWithoutLast);
    setLoading(true);

    try {
      const response = await axios.post('/.netlify/functions/grok-chat', {
        messages: messagesWithoutLast,
        character: character
      });

      const assistantMessage = {
        role: 'assistant',
        content: response.data.message
      };

      setMessages([...messagesWithoutLast, assistantMessage]);
      showSpotlight('Message regenerated', 'success');
    } catch (error) {
      console.error('Error regenerating:', error);
      showSpotlight('Failed to regenerate message', 'error');
      setMessages(messages);
    } finally {
      setLoading(false);
    }
  };

  if (!character) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col">
      <SEO title={`Chat with ${character.name}`} description="AI Character Chat" />

      {spotlight && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-8 py-4 rounded-2xl shadow-2xl border-2 backdrop-blur-lg animate-bounce ${
          spotlight.type === 'success' 
            ? 'bg-green-500/20 border-green-400/50 text-green-100' 
            : spotlight.type === 'error'
            ? 'bg-red-500/20 border-red-400/50 text-red-100'
            : 'bg-blue-500/20 border-blue-400/50 text-blue-100'
        }`}>
          <div className="flex items-center space-x-3">
            <span className="text-2xl">
              {spotlight.type === 'success' ? '✅' : spotlight.type === 'error' ? '⚠️' : 'ℹ️'}
            </span>
            <span className="font-semibold">{spotlight.message}</span>
          </div>
        </div>
      )}

      <div className="backdrop-blur-lg bg-black/30 border-b border-white/10 shadow-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {character.avatarData && (
                <img
                  src={character.avatarData}
                  alt={character.name}
                  className="w-12 h-12 rounded-full border-2 border-purple-400/50"
                />
              )}
              <div>
                <h1 className="text-2xl font-bold text-white">{character.name}</h1>
                <p className="text-sm text-blue-300">Powered by xAI Grok</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowGallery(!showGallery)}
                className="px-4 py-2 bg-purple-600/80 hover:bg-purple-600 text-white rounded-lg transition font-medium"
              >
                🖼️ Gallery
              </button>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="px-4 py-2 bg-blue-600/80 hover:bg-blue-600 text-white rounded-lg transition font-medium"
              >
                📋 Info
              </button>
              <button
                onClick={() => router.push('/character-select')}
                className="px-4 py-2 bg-slate-600/80 hover:bg-slate-600 text-white rounded-lg transition font-medium"
              >
                ← Back
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="container mx-auto px-4 py-6 max-w-5xl">
          <CharacterPreview
            character={character}
            onUpdate={handleUpdateCharacter}
            onAvatarChange={(avatarData) => handleUpdateCharacter({ ...character, avatarData })}
          />
        </div>
      )}

      {showGallery && (
        <div className="container mx-auto px-4 py-6 max-w-5xl">
          <CharacterGallery
            character={character}
            onUpdateCharacter={handleUpdateCharacter}
          />
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="container mx-auto max-w-4xl space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] p-4 rounded-2xl backdrop-blur-lg ${
                  msg.role === 'user'
                    ? 'bg-blue-600/80 text-white border border-blue-400/30'
                    : 'bg-purple-600/80 text-white border border-purple-400/30'
                }`}
              >
                <div className="flex items-start space-x-3">
                  {msg.role === 'assistant' && character.avatarData && (
                    <img
                      src={character.avatarData}
                      alt={character.name}
                      className="w-8 h-8 rounded-full border border-white/30 flex-shrink-0"
                    />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-semibold mb-1 opacity-80">
                      {msg.role === 'user' ? 'You' : character.name}
                    </p>
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="max-w-[75%] p-4 rounded-2xl backdrop-blur-lg bg-purple-600/80 border border-purple-400/30">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="backdrop-blur-lg bg-black/30 border-t border-white/10 shadow-xl">
        <div className="container mx-auto px-4 py-4 max-w-4xl">
          <div className="flex space-x-2">
            <button
              onClick={handleRegenerate}
              disabled={loading || messages.length < 2}
              className="px-4 py-2 bg-slate-600/80 hover:bg-slate-600 disabled:bg-slate-600/30 text-white rounded-lg transition font-medium disabled:cursor-not-allowed"
              title="Regenerate last response"
            >
              🔄
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-400/50 focus:border-white/30 resize-none"
              rows="2"
              disabled={loading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="px-8 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-purple-600/30 disabled:to-blue-600/30 text-white font-bold rounded-xl transition transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed shadow-lg"
            >
              Send
            </button>
          </div>
          <p className="text-xs text-blue-300/50 mt-2 text-center">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}
