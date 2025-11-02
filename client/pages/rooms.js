import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Link from 'next/link';

const DEFAULT_ROOMS = ['general','soporte','random'];

export default function Rooms() {
  const router = useRouter();
  const { name } = router.query;
  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [newRoom, setNewRoom] = useState('');

  useEffect(()=> {
    setRooms(prev => Array.from(new Set([...prev])));
  }, []);

  const createRoom = () => {
    if (!newRoom.trim()) return alert('Nombre de sala vacío');
    setRooms(r => [...r, newRoom.trim()]);
    setNewRoom('');
  };

  if (!name) return (
    <div style={styles.container}>
      <div style={styles.card}>
        <p style={{ fontSize: 18 }}>Se requiere alias.</p>
        <Link href="/" style={styles.linkButton}>Volver</Link>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}> Salas disponibles</h2>
        <p style={{ color: '#555' }}>Bienvenid@, <strong>{name}</strong></p>

        <ul style={{ listStyle: 'none', padding: 0, marginTop: 20 }}>
          {rooms.map(r => (
            <li key={r} style={{ marginBottom: 10 }}>
              <Link
                href={`/chat/${encodeURIComponent(r)}?name=${encodeURIComponent(name)}`}
                style={styles.roomLink}
              >
                #{r}
              </Link>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: 30 }}>
          <h4 style={{ marginBottom: 10 }}>➕ Crear nueva sala</h4>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              value={newRoom}
              onChange={e => setNewRoom(e.target.value)}
              placeholder="Nombre de la sala"
              style={styles.input}
            />
            <button onClick={createRoom} style={styles.button}>Crear</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a2244ff 0%, #764ba2 100%)',
    fontFamily: 'Segoe UI, sans-serif',
  },
  card: {
    background: '#fff',
    borderRadius: 12,
    padding: '30px 40px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    width: 400,
  },
  title: {
    marginBottom: 10,
    color: '#333',
  },
  roomLink: {
    display: 'block',
    padding: '10px 14px',
    border: '1px solid #ddd',
    borderRadius: 8,
    textDecoration: 'none',
    color: '#333',
    fontWeight: '500',
    background: '#f9f9f9',
    transition: 'all 0.2s ease',
  },
  linkButton: {
    display: 'inline-block',
    marginTop: 10,
    padding: '10px 14px',
    borderRadius: 8,
    background: '#07113bff',
    color: 'white',
    textDecoration: 'none',
  },
  input: {
    flex: 1,
    padding: '10px',
    borderRadius: 8,
    border: '1px solid #ccc',
    outline: 'none',
    fontSize: 15,
  },
  button: {
    padding: '10px 16px',
    borderRadius: 8,
    border: 'none',
    background: '#c73939ff',
    color: 'white',
    fontWeight: 600,
    cursor: 'pointer',
    transition: '0.2s',
  },
};
