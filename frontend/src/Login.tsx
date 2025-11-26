import { useState } from "react";

// Ajuste a URL se necessário
const API_URL = "http://localhost:8000/api/auth/login"; 

interface LoginProps {
  onLoginSuccess: (token: string) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensagem || "Erro ao fazer login");
      }

      // Sucesso: passamos o token para o componente pai (App)
      if (data.token) {
        onLoginSuccess(data.token);
      }
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div className="login-container">
      <h2>Entrar no Brazino Record</h2>
      <form onSubmit={handleSubmit} className="login-form">
        <div>
          <label>Email:</label>
          <input 
            type="email" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            required 
          />
        </div>
        <div>
          <label>Senha:</label>
          <input 
            type="password" 
            value={senha} 
            onChange={e => setSenha(e.target.value)} 
            required 
          />
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button type="submit">Entrar</button>
      </form>
      
      <style>{`
        .login-container { max-width: 300px; margin: 50px auto; padding: 20px; border: 1px solid #ccc; border-radius: 8px; }
        .login-form div { margin-bottom: 15px; }
        .login-form input { width: 100%; padding: 8px; margin-top: 5px; }
        .login-form button { width: 100%; padding: 10px; background: #007bff; color: white; border: none; cursor: pointer; }
      `}</style>
    </div>
  );
}