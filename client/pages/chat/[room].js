import { useRouter } from 'next/router';
import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';

let socket;

export default function Chat() {
  const router = useRouter();
  const { room } = router.query;
  const name = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('name') : null;

  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const typingTimeout = useRef(null);
  const messagesEndRef = useRef(null);

  const SERVER = process.env.NEXT_PUBLIC_SERVER || 'http://localhost:4000';

  useEffect(() => {
    if (!room || !name) return;
    socket = io(SERVER, { autoConnect: false });
    socket.connect();

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-room', { name, room }, (res) => {
        if (res?.error) {
          alert(res.error);
          router.push('/');
        }
      });
    });

    socket.on('user-list', list => setUsers(list));
    socket.on('user-connected', u => {
      setMessages(m => [...m, { system: true, text: `${u.name} se unió` }]);
    });
    socket.on('user-disconnected', u => {
      setMessages(m => [...m, { system: true, text: `${u.name} salió` }]);
    });

    socket.on('new-message', msg => {
      setMessages(m => [...m, msg]);
    });

    socket.on('typing-start', ({ id, name }) => {
      setTypingUsers(t => ({ ...t, [id]: name }));
    });

    socket.on('typing-stop', ({ id }) => {
      setTypingUsers(t => {
        const copy = {...t}; delete copy[id]; return copy;
      });
    });

    socket.on('disconnect', () => setConnected(false));

    return () => {
      socket.emit('leave-room');
      socket.disconnect();
      socket = null;
    };
  }, [room, name]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = () => {
    if (!text.trim()) return;
    socket.emit('new-message', { text }, (res) => {
      if (res?.error) return alert(res.error);
      setText('');
      socket.emit('typing-stop');
    });
  };

  const onTyping = (v) => {
    setText(v);
    if (!socket) return;
    socket.emit('typing-start');
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing-stop');
    }, 900);
  };

  return (
    <div style={styles.container}>
      <div style={styles.chatBox}>
        <div style={styles.header}>
          <h3>#{room}</h3>
          <p style={{ color: connected ? '#22c55e' : '#ef4444' }}>
            {connected ? '🟢 Conectado' : '🔴 Desconectado'}
          </p>
        </div>

        <div style={styles.body}>
          <div style={styles.messages}>
            {messages.map((m,i) => (
              m.system ? <div key={i} style={styles.systemMsg}>{m.text}</div>
              : <div key={i} style={styles.msg}><strong>{m.name}</strong>: {m.text}</div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div style={styles.sidebar}>
            <h4>👥 Usuarios</h4>
            <ul style={{ paddingLeft: 15 }}>
              {users.map(u => <li key={u.id}>{u.name}</li>)}
            </ul>
            <h5 style={{ marginTop: 10 }}>✍️ Escribiendo...</h5>
            <ul style={{ paddingLeft: 15, color: '#666', fontStyle: 'italic' }}>
              {Object.values(typingUsers).length === 0
                ? <li>Nadie</li>
                : Object.values(typingUsers).map((n, idx) => <li key={idx}>{n}...</li>)
              }
            </ul>
          </div>
        </div>

        <div style={styles.inputArea}>
          <input
            value={text}
            onChange={e=>onTyping(e.target.value)}
            placeholder="Escribe un mensaje..."
            style={styles.input}
          />
          <button onClick={send} style={styles.sendBtn}>Enviar</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Segoe UI, sans-serif',
  },
  chatBox: {
    width: 900,
    background: '#fff',
    borderRadius: 12,
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    padding: 20,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #ddd',
    paddingBottom: 10,
  },
  body: {
    display: 'flex',
    marginTop: 15,
    gap: 20,
  },
  messages: {
    flex: 1,
    background: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    height: 400,
    overflowY: 'auto',
  },
  sidebar: {
    width: 200,
    background: '#fafafa',
    border: '1px solid #eee',
    borderRadius: 8,
    padding: 10,
  },
  msg: {
    marginBottom: 8,
  },
  systemMsg: {
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 6,
  },
  inputArea: {
    display: 'flex',
    marginTop: 10,
    gap: 10,
  },
  input: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    border: '1px solid #ccc',
    outline: 'none',
  },
  sendBtn: {
    padding: '10px 16px',
    borderRadius: 8,
    border: 'none',
    background: '#667eea',
    color: 'white',
    fontWeight: 600,
    cursor: 'pointer',
  },
};
