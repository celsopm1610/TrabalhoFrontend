import { useState } from "react";
import { Link } from "react-router-dom";

// URL ajustada conforme a correção do passo 2
const API_URL = "http://localhost:8000/api/auth/registro"; 

interface CadastroProps {
  onSuccess: () => void;      // Ir para login após sucesso
  onSwitchToLogin: () => void; // Botão "Já tenho conta"
}

export default function Cadastro({ onSuccess, onSwitchToLogin }: CadastroProps) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Envia os dados que o seu AuthController espera
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          nome, 
          email, 
          senha,
          tipo: "usuario" // Padrão fixo, já que o usuário comum não escolhe ser admin
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensagem || "Erro ao registar");
      }

      alert("Conta criada com sucesso!");
      onSuccess(); // Chama a função para mudar a tela para Login
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <h2>Criar Conta</h2>
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <label>Nome:</label>
          <input 
            type="text" 
            value={nome} 
            onChange={e => setNome(e.target.value)} 
            required 
            placeholder="Seu nome completo"
          />
        </div>
        <div className="form-group">
          <label>Email:</label>
          <input 
            type="email" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            required 
            placeholder="exemplo@email.com"
          />
        </div>
        <div className="form-group">
          <label>Senha:</label>
          <input 
            type="password" 
            value={senha} 
            onChange={e => setSenha(e.target.value)} 
            required 
            minLength={6}
            placeholder="Mínimo 6 caracteres"
          />
        </div>
        
        {error && <div className="error-msg">{error}</div>}
        
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "A criar conta..." : "Registar"}
        </button>
      </form>

      <div className="auth-footer">
        <p>Já tem uma conta?</p>
        <Link to='/' className="link-btn">
            Entrar
        </Link>
      </div>

      <style>{`
        .auth-container { max-width: 400px; margin: 40px auto; padding: 30px; border-radius: 8px; background: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.1); color: #333; }
        .auth-form .form-group { margin-bottom: 15px; }
        .auth-form label { display: block; margin-bottom: 5px; font-weight: 500; }
        .auth-form input { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
        .btn-primary { width: 100%; padding: 12px; background: #28a745; color: white; border: none; border-radius: 4px; font-size: 16px; cursor: pointer; transition: background 0.2s; }
        .btn-primary:hover { background: #218838; }
        .error-msg { color: #dc3545; background: #f8d7da; padding: 10px; border-radius: 4px; margin-bottom: 15px; font-size: 14px; }
        .auth-footer { margin-top: 20px; text-align: center; border-top: 1px solid #eee; padding-top: 15px; }
        .link-btn { background: none; border: none; color: #007bff; text-decoration: underline; cursor: pointer; }
      `}</style>
    </div>
  );
}