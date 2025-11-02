import { useRouter } from 'next/router';
import { useState } from 'react';

export default function Home() {
  const [name, setName] = useState('');
  const router = useRouter();

  const go = () => {
    if (!name.trim()) return alert('Ingresa un alias');
    router.push(`/rooms?name=${encodeURIComponent(name.trim())}`);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Chat en Tiempo Real</h1>
        <p style={styles.subtitle}>Ingresa un alias temporal para comenzar</p>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Tu alias"
          style={styles.input}
        />
        <button onClick={go} style={styles.button}>Entrar</button>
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
    background: 'linear-gradient(135deg, #141e4bff 0%, #764ba2 100%)',
    fontFamily: 'Segoe UI, sans-serif',
  },
  card: {
    background: '#fff',
    borderRadius: 12,
    padding: '40px 50px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
    textAlign: 'center',
    width: 400,
  },
  title: { color: '#333', marginBottom: 10 },
  subtitle: { color: '#555', marginBottom: 20 },
  input: {
    width: '100%',
    padding: '10px',
    fontSize: 16,
    borderRadius: 8,
    border: '1px solid #ccc',
    marginBottom: 20,
    outline: 'none',
  },
  button: {
    width: '100%',
    padding: '10px',
    borderRadius: 8,
    border: 'none',
    background: '#667eea',
    color: 'white',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    transition: '0.2s',
  },
};
