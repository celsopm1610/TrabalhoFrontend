import { useEffect, useState } from "react";
import "./App.css";

/* ----------------------
  Configuração do API
------------------------*/
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

async function apiFetch(path: string, opts: RequestInit = {}) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as Record<string, string>),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  try {
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) throw { status: res.status, body: json || text };
    return json;
  } catch (err) {
    if (res.ok) return text;
    throw err;
  }
}

/* ----------------------
  Tipos
------------------------*/
type Album = {
  _id: string;
  nome: string;
  artista: string;
  preco: number;
  capa?: string;
};

type CartItem = {
  albumId: string;
  nome: string;
  artista: string;
  precoUnitario: number;
  quantidade: number;
  capa?: string;
};

type Carrinho = {
  itens: CartItem[];
  total: number;
};

/* ----------------------
  App
------------------------*/
export default function App() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState<Carrinho>({ itens: [], total: 0 });
  const [message, setMessage] = useState<string | null>(null);

  // fetch albums on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/produtos", { method: "GET" });
        if (res && res.length > 0) {
          setAlbums(res);
        } else {
          setAlbums([
            {
              _id: "1",
              nome: "Astroworld",
              artista: "Travis Scott",
              preco: 59.9,
              capa: "https://upload.wikimedia.org/wikipedia/en/0/0b/Travis_Scott_-_Astroworld.png"
            },
            {
              _id: "2",
              nome: "To Pimp a Butterfly",
              artista: "Kendrick Lamar",
              preco: 49.9,
              capa: "https://upload.wikimedia.org/wikipedia/en/9/9e/To_Pimp_a_Butterfly_cover.png"
            }
          ]);
        }
      } catch (err) {
        console.error("Erro ao buscar produtos", err);
        setAlbums([
          {
            _id: "1",
            nome: "Astroworld",
            artista: "Travis Scott",
            preco: 59.9,
            capa: "https://i.discogs.com/PP5Mxw074uo3Qi0ObWA3nJoBzNqUbxqe9JkdFz3U6vM/rs:fit/g:sm/q:90/h:537/w:600/czM6Ly9kaXNjb2dz/LWRhdGFiYXNlLWlt/YWdlcy9SLTEyNjg1/NDA4LTE2NTU3MDYy/ODItMTE2MC5wbmc.jpeg"
          },
          {
            _id: "2",
            nome: "My Beautiful Dark Twisted Fantasy",
            artista: "Kanye West",
            preco: 79.9,
            capa: "https://i.scdn.co/image/ab67616d0000b273d9194aa18fa4c9362b47464f"
          }
        ]);
        setMessage("Carregando álbuns padrão (offline).");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /// Carrinho
  function addToCart(album: Album, quantidade = 1) {
    const existing = cart.itens.find(i => i.albumId === album._id);
    let newItens;
    if (existing) {
      newItens = cart.itens.map(i =>
        i.albumId === album._id ? { ...i, quantidade: i.quantidade + quantidade } : i
      );
    } else {
      newItens = [
        ...cart.itens,
        {
          albumId: album._id,
          nome: album.nome,
          artista: album.artista,
          precoUnitario: album.preco,
          quantidade,
          capa: album.capa
        }
      ];
    }
    const total = newItens.reduce((sum, i) => sum + i.precoUnitario * i.quantidade, 0);
    setCart({ itens: newItens, total });
    setMessage("Álbum adicionado ao carrinho!");
  }

  function removeFromCart(albumId: string) {
    const newItens = cart.itens.filter(i => i.albumId !== albumId);
    const total = newItens.reduce((sum, i) => sum + i.precoUnitario * i.quantidade, 0);
    setCart({ itens: newItens, total });
    setMessage("Removido do carrinho.");
  }

  function finalizarCompra() {
    setCart({ itens: [], total: 0 });
    setMessage("Compra finalizada! Carrinho esvaziado.");
  }

  /* ----------------------
    UI
  ------------------------*/
  return (
    <div className="app-root">
      <header className="header">
        <h1>Brazino Record</h1>
      </header>

      <main className="main">
        {message && (
          <div className="message">
            <span>{message}</span>
            <button className="x" onClick={() => setMessage(null)}>×</button>
          </div>
        )}

        <section className="catalog">
          <h2>Álbuns</h2>
          {loading ? <p>Carregando...</p> : (
            <div className="grid">
              {albums.map(a => (
                <div key={a._id} className="card">
                  <img src={a.capa} alt={a.nome} className="cover" />
                  <h3>{a.nome}</h3>
                  <p className="artist">{a.artista}</p>
                  <p className="price">R$ {a.preco.toFixed(2)}</p>
                  <div className="card-actions">
                    <button onClick={() => addToCart(a)} className="btn">Adicionar</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="sidebar">
          <h3>Carrinho</h3>
          {cart.itens.length ? (
            <>
              <ul>
                {cart.itens.map(item => (
                  <li key={item.albumId} className="cart-item">
                    <img src={item.capa} alt={item.nome} className="mini" />
                    <div>
                      <strong>{item.nome}</strong>
                      <div className="small">{item.artista}</div>
                      <div className="small">Qtd: {item.quantidade} • R$ {(item.precoUnitario * item.quantidade).toFixed(2)}</div>
                    </div>
                    <button className="btn small danger" onClick={() => removeFromCart(item.albumId)}>Remover</button>
                  </li>
                ))}
              </ul>
              <div className="cart-total">
                <strong>Total: R$ {cart.total.toFixed(2)}</strong>
              </div>
              <div className="cart-actions">
                <button className="btn primary" onClick={finalizarCompra}>Finalizar Compra</button>
              </div>
            </>
          ) : (
            <p>Seu carrinho está vazio.</p>
          )}
        </aside>
      </main>
    </div>
  );
}
