import React, { useState, useEffect, useRef, useCallback } from 'react';
import { apiCall } from '../api/api';
import { useAuth } from '../context/AuthContext';
import '../styles/chat.css';

export default function ChatWidget() {
  const { loggedIn, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const bottomRef = useRef(null);

  const loadUnread = useCallback(async () => {
    if (!loggedIn) return;
    const res = await apiCall('messages.php?action=check_unread');
    if (res?.success && res.data) {
      setUnreadCount(res.data.unread_count || 0);
    }
  }, [loggedIn]);

  const loadContacts = useCallback(async () => {
    if (!loggedIn) return [];
    const res = await apiCall('messages.php?action=get_users');
    if (res?.success && Array.isArray(res.data)) {
      setContacts(res.data);
      return res.data;
    }
    return [];
  }, [loggedIn]);

  const loadConversation = useCallback(async (contactId) => {
    if (!loggedIn || !contactId) return;
    const res = await apiCall(`messages.php?action=get_conversation&user_id=${contactId}`);
    if (res?.success && Array.isArray(res.data)) {
      setMessages(res.data);
      loadUnread();
    }
  }, [loggedIn, loadUnread]);

  useEffect(() => {
    if (!loggedIn) {
      setOpen(false);
      setSelectedContact(null);
      setContacts([]);
      setMessages([]);
      setUnreadCount(0);
      return;
    }
    loadUnread();
    const timer = setInterval(loadUnread, 5000);
    return () => clearInterval(timer);
  }, [loggedIn, loadUnread]);

  useEffect(() => {
    if (!open || !loggedIn) return;
    loadContacts();
  }, [open, loggedIn, loadContacts]);

  useEffect(() => {
    if (!open || !selectedContact) return;
    loadConversation(selectedContact.id);
    const timer = setInterval(() => loadConversation(selectedContact.id), 3000);
    return () => clearInterval(timer);
  }, [open, selectedContact, loadConversation]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const handleOpenEvent = async (e) => {
      if (!loggedIn) return;
      const prefill = e.detail?.prefill || '';
      setOpen(true);
      const list = await loadContacts();
      if (list.length > 0) {
        const adminTarget = list.find(c => c.role === 'admin') || list[0];
        setSelectedContact(adminTarget);
      }
      if (prefill) setInput(prefill);
    };
    window.addEventListener('paws:open-chat', handleOpenEvent);
    return () => window.removeEventListener('paws:open-chat', handleOpenEvent);
  }, [loggedIn, loadContacts]);

  if (!loggedIn) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!selectedContact || !input.trim()) return;
    const text = input.trim();
    setInput('');
    await apiCall('messages.php?action=send', 'POST', {
      receiver_id: selectedContact.id,
      message: text,
    });
    await loadConversation(selectedContact.id);
  };

  return (
    <>
      <button
        type="button"
        className="chat-widget-btn"
        onClick={() => setOpen(o => !o)}
        aria-label="Open live chat"
        title="Chat with Paws Shelter"
      >
        <img src="/images/chat_icon_orange.png" alt="Chat" />
        {unreadCount > 0 && <span className="chat-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      <div className={`chat-box ${open ? 'active' : ''}`}>
        <div className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {selectedContact && (
              <button
                type="button"
                className="chat-close"
                onClick={() => setSelectedContact(null)}
                title="Back to contacts"
              >
                ←
              </button>
            )}
            <h3>{selectedContact ? selectedContact.name : '💬 Shelter Chat'}</h3>
          </div>
          <button
            type="button"
            className="chat-close"
            onClick={() => setOpen(false)}
            aria-label="Close chat"
          >
            ×
          </button>
        </div>

        <div className="chat-body">
          {!selectedContact ? (
            <div className="user-list">
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                Select a conversation to start messaging:
              </p>
              {contacts.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>
                  No contacts available yet.
                </p>
              ) : (
                contacts.map(c => (
                  <div
                    key={c.id}
                    className="user-item"
                    onClick={() => setSelectedContact(c)}
                  >
                    <div className="user-avatar">{c.name?.charAt(0).toUpperCase()}</div>
                    <div className="user-info" style={{ flex: 1 }}>
                      <h4>{c.name}</h4>
                      <span>{c.role}</span>
                    </div>
                    {c.unread > 0 && (
                      <span
                        className="status-badge badge-solid-red"
                        style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                      >
                        {c.unread}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="conversation-view">
              {messages.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 24 }}>
                  Start the conversation with {selectedContact.name} 🐾
                </p>
              ) : (
                messages.map(m => {
                  const isMine = String(m.sender_id) === String(user?.id);
                  return (
                    <div
                      key={m.id}
                      className={`message-bubble ${isMine ? 'message-sent' : 'message-received'}`}
                    >
                      {m.message}
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {selectedContact && (
          <form className="chat-footer" onSubmit={handleSend}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Write a message..."
            />
            <button type="submit" className="chat-send-btn" aria-label="Send message">
              ➤
            </button>
          </form>
        )}
      </div>
    </>
  );
}
