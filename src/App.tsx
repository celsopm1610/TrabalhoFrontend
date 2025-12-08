import { useEffect, useState } from "react";
import "./App.css";
import Login from "./Login"; // Importe o componente criado acima

// Ajuste para a porta correta do seu backend (3000 conforme server.ts)
const API_BASE = "https://trabalhobackend-2gyk.onrender.com/api"; 

// Função auxiliar para Fetch com Token
async function apiFetch(path: string, token: string | null, opts: RequestInit = {}) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as Record<string, string>),
  };

  // INJETAR TOKEN AUTOMATICAMENTE
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  
  try {
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) throw { status: res.status, body: json || text };
    return json;
  } catch (err) {
    if (res.ok) return text;
    throw err; // Repassa o erro para ser tratado no componente
  }
}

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

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Carrinho>({ itens: [], total: 0 });
  const [message, setMessage] = useState<string | null>(null);

  // Salva token no localStorage ao mudar
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      fetchCarrinho(); // Carrega o carrinho do usuário ao logar
    } else {
      localStorage.removeItem("token");
      setCart({ itens: [], total: 0 });
    }
  }, [token]);

  // Busca álbuns (Produtos)
  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/produtos", null, { method: "GET" });
        if (res && Array.isArray(res)) {
          setAlbums(res);
        } else {
          // Dados mockados caso a API falhe (mantive seus dados)
          setAlbums([
             { _id: "1", nome: "Astroworld", artista: "Travis Scott", preco: 59.9, capa: "https://upload.wikimedia.org/wikipedia/en/0/0b/Travis_Scott_-_Astroworld.png" },
             { _id: "2", nome: "To Pimp a Butterfly", artista: "Kendrick Lamar", preco: 49.9, capa: "https://upload.wikimedia.org/wikipedia/en/9/9e/To_Pimp_a_Butterfly_cover.png" }
          ]);
        }
      } catch (err) {
        console.error("Erro ao buscar produtos", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Função para buscar carrinho do banco
  async function fetchCarrinho() {
    if (!token) return;
    try {
      const res = await apiFetch("/carrinho", token, { method: "GET" });
      if (res && res.itens) {
        setCart({ itens: res.itens, total: res.total || 0 });
      } else {
        setCart({ itens: [], total: 0 });
      }
    } catch (err) {
      console.error("Erro ao carregar carrinho", err);
      setCart({ itens: [], total: 0 });
    }
  }

  // Adicionar ao Carrinho (CORRIGIDO)
  async function addToCart(album: Album, quantidade = 1) {
    if (!token) {
      setMessage("Você precisa estar logado para comprar!");
      return;
    }

    try {
      // 1. Tenta salvar no backend PRIMEIRO
      await apiFetch("/carrinho/adicionar", token, {
        method: "POST",
        body: JSON.stringify({
          albumId: album._id,
          quantidade: quantidade
        })
      });

      // 2. Se der sucesso (não cair no catch), atualiza o estado visual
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

    } catch (err: any) {
      console.error(err);
      setMessage(`Erro: ${err.body?.mensagem || "Não foi possível adicionar"}`);
    }
  }

  function removeFromCart(albumId: string) {
    // Lógica para remover (deve também chamar API com apiFetch e token)
    const newItens = cart.itens.filter(i => i.albumId !== albumId);
    const total = newItens.reduce((sum, i) => sum + i.precoUnitario * i.quantidade, 0);
    setCart({ itens: newItens, total });
  }

  function logout() {
    setToken(null);
  }

  // Se não tiver token, mostra Login
  if (!token) {
    return <Login onLoginSuccess={setToken} />;
  }

  return (
    <div className="app-root">
      <header className="header">
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <h1>Brazino Record</h1>
            <button onClick={logout} className="btn small danger">Sair</button>
        </div>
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
                  <p className="price">R$ {Number(a.preco/10 || 0).toFixed(2)}</p>
                  <button onClick={() => addToCart(a)} className="btn">Adicionar</button>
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
                    <div>
                      <strong>{item.nome}</strong>
                      <div className="small">Qtd: {item.quantidade}</div>
                    </div>
                    <button className="btn small danger" onClick={() => removeFromCart(item.albumId)}>Remover</button>
                  </li>
                ))}
              </ul>
              <div className="cart-total">
                <strong>Total: R$ {cart.total/10}</strong>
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