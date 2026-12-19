import { useEffect, useRef, useState } from "react";
import { Camera, Check, Mail, Save } from "lucide-react";
import NavApp from "../../design-system/NavApp";
import { Barra, Botao, Campo, TextoVivo } from "../../design-system/ui";
import { useInclinar, useMovimento } from "../../design-system/movimento";
import { api, getUsuarioLogado, salvarUsuarioLogado } from "../../lib/auth";
import { getLevelInfo } from "../../lib/xp";
import { classeDoUsuario } from "../../lib/classes";
import { avatarDe } from "../../lib/chatUtils";
import "./perfil.css";

const TAMANHO_AVATAR = 256;           // o avatar é recortado e reduzido antes de enviar
const ARQUIVO_MAX = 10 * 1024 * 1024; // limite do arquivo original escolhido
import { LIMITES as REGRAS, validarNome } from "@shared/regras.js";

const LIMITES = { nome: REGRAS.nomeMax, bio: REGRAS.bioMax, jogos: REGRAS.jogosMax };

// Recorta a imagem em quadrado e reduz para 256x256 (JPEG), gerando poucas dezenas de KB
const reduzirImagem = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const lado = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = TAMANHO_AVATAR;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#14141c"; // fundo para imagens com transparência
      ctx.fillRect(0, 0, TAMANHO_AVATAR, TAMANHO_AVATAR);
      ctx.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, TAMANHO_AVATAR, TAMANHO_AVATAR);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    img.src = src;
  });

// Versões antigas guardavam o perfil em chaves soltas do navegador
const chavesAntigas = (email) => ["nome", "bio", "jogos", "avatar"].map((c) => `${c}_${email}`);

export default function Perfil() {
  // Começa com os dados já conhecidos e atualiza com o servidor em seguida
  const [inicial] = useState(() => getUsuarioLogado() || {});
  const [nome, setNome] = useState(inicial.nome || "");
  const [bio, setBio] = useState(inicial.bio || "");
  const [jogos, setJogos] = useState(inicial.jogos || "");
  const [avatar, setAvatar] = useState(inicial.avatar || null);
  const [email, setEmail] = useState(inicial.email || "");
  const [nivel, setNivel] = useState(getLevelInfo);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState(null); // { tipo: "sucesso" | "erro", mensagem }
  const [classe] = useState(() => classeDoUsuario(inicial.nome, inicial.email, inicial.id));
  const uploadRef = useRef(null);
  const avisoTimeout = useRef(null);
  useMovimento();
  useInclinar();

  const preencher = (u) => {
    setNome(u.nome || "");
    setBio(u.bio || "");
    setJogos(u.jogos || "");
    setAvatar(u.avatar || null);
    setEmail(u.email || "");
  };

  const mostrarAviso = (mensagem, tipo) => {
    setAviso({ mensagem, tipo });
    clearTimeout(avisoTimeout.current);
    avisoTimeout.current = setTimeout(() => setAviso(null), 4000);
  };

  // Carrega do servidor (fonte oficial); dados antigos do navegador só preenchem campos vazios
  useEffect(() => {
    api("/usuarios/me")
      .then(async (usuario) => {
        salvarUsuarioLogado(usuario);
        const [nomeAntigo, bioAntiga, jogosAntigos, avatarAntigo] = chavesAntigas(usuario.email || "anon").map((k) => localStorage.getItem(k));
        preencher({
          ...usuario,
          nome: usuario.nome || nomeAntigo,
          bio: usuario.bio || bioAntiga,
          jogos: usuario.jogos || jogosAntigos,
          avatar: usuario.avatar || (avatarAntigo ? await reduzirImagem(avatarAntigo).catch(() => null) : null),
        });
      })
      .catch((err) => {
        if (err.status !== 401) mostrarAviso("Não foi possível carregar seu perfil do servidor.", "erro");
      });

    const atualizarNivel = () => setNivel(getLevelInfo());
    window.addEventListener("xpUpdated", atualizarNivel);
    return () => {
      window.removeEventListener("xpUpdated", atualizarNivel);
      clearTimeout(avisoTimeout.current);
    };
  }, []);

  // Envia o perfil ao servidor; retorna true se deu certo
  const enviarPerfil = async (dados, mensagemSucesso) => {
    const nomeLimpo = dados.nome.trim();
    const erroNome = validarNome(nomeLimpo);
    if (erroNome) {
      mostrarAviso(erroNome, "erro");
      return false;
    }
    setSalvando(true);
    try {
      const { usuario } = await api("/usuarios/perfil-update", {
        method: "PUT",
        body: { nome: nomeLimpo, bio: dados.bio.trim(), jogos: dados.jogos.trim(), avatar: dados.avatar },
      });
      salvarUsuarioLogado(usuario);
      chavesAntigas(usuario.email || "anon").forEach((k) => localStorage.removeItem(k));
      mostrarAviso(mensagemSucesso, "sucesso");
      return true;
    } catch (err) {
      if (err.status !== 401) mostrarAviso(err.message || "Não foi possível salvar o perfil.", "erro");
      return false;
    } finally {
      setSalvando(false);
    }
  };

  const trocarAvatar = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) return mostrarAviso("Formato não suportado. Use PNG, JPG ou WEBP.", "erro");
    if (file.size > ARQUIVO_MAX) return mostrarAviso("Imagem muito grande (máximo de 10 MB).", "erro");

    const url = URL.createObjectURL(file);
    try {
      const reduzida = await reduzirImagem(url);
      const anterior = avatar;
      setAvatar(reduzida);
      const ok = await enviarPerfil({ nome, bio, jogos, avatar: reduzida }, "Avatar atualizado!");
      if (!ok) setAvatar(anterior);
    } catch (err) {
      mostrarAviso(err.message, "erro");
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const salvar = (e) => {
    e.preventDefault();
    enviarPerfil({ nome, bio, jogos, avatar }, "Alterações salvas com sucesso!");
  };

  const listaJogos = jogos.split(",").map((j) => j.trim()).filter(Boolean);

  return (
    <div className="dp perfil-dp">
      <div className="dp-grade">
        <NavApp />

        <section className="dp-container perfil-dp__topo">
          <p className="dp-chamada dp-revelar">Ficha do aventureiro</p>
          <TextoVivo as="h1" letras className="dp-display dp-display--lg" linhas={[["Meu", ["perfil", "dp-degrade"]]]} />
        </section>
      </div>

      <div className="dp-container perfil-dp__grade">
        {/* ============ Identidade ============ */}
        <aside className="dp-vidro perfil-dp__cartao dp-revelar" data-revelar="esquerda">
          <button type="button" className="perfil-dp__avatar" onClick={() => !salvando && uploadRef.current.click()} aria-label="Trocar foto de perfil" disabled={salvando}>
            <img src={avatar || avatarDe({ nome })} alt="" />
            <span className="perfil-dp__avatar-acao"><Camera size={20} aria-hidden="true" /> Trocar foto</span>
          </button>
          <input type="file" ref={uploadRef} onChange={trocarAvatar} accept="image/png,image/jpeg,image/webp,image/gif" hidden />

          <div className="perfil-dp__identidade">
            <h2 className="dp-subtitulo">{nome || "Novo aventureiro"}</h2>
            {email && <span className="dp-pequeno perfil-dp__email"><Mail size={14} aria-hidden="true" /> {email}</span>}
            <span className="dp-chip">{classe.nome}</span>
          </div>

          <div className="perfil-dp__nivel">
            <div className="perfil-dp__linha"><strong>Nível {nivel.level}</strong><span className="dp-pequeno">{nivel.xp} XP</span></div>
            <Barra valor={nivel.progress} max={nivel.xpToNext} rotulo="Progresso até o próximo nível" />
            <span className="dp-pequeno">Faltam {nivel.xpToNext - nivel.progress} XP para o nível {nivel.level + 1}</span>
          </div>

          {listaJogos.length > 0 && (
            <div className="perfil-dp__jogos">
              <span className="perfil-dp__rotulo">Grimório de jogos</span>
              <div className="dp-linha" style={{ gap: 6 }}>{listaJogos.map((j) => <span key={j} className="dp-chip">{j}</span>)}</div>
            </div>
          )}
        </aside>

        {/* ============ Edição ============ */}
        <form className="dp-vidro perfil-dp__form dp-revelar" data-revelar="direita" onSubmit={salvar}>
          <div>
            <span className="perfil-dp__rotulo">Editar ficha</span>
            <h2 className="dp-subtitulo">Conte quem é o seu herói</h2>
          </div>

          <Campo rotulo="Nome do personagem" id="perfil-nome" ajuda={`${nome.length}/${LIMITES.nome}`}>
            <input id="perfil-nome" className="dp-input" type="text" value={nome} maxLength={LIMITES.nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome de aventureiro" autoComplete="nickname" />
          </Campo>

          <Campo rotulo="Biografia do herói" id="perfil-bio" ajuda={`${bio.length}/${LIMITES.bio}`}>
            <textarea id="perfil-bio" className="dp-input perfil-dp__texto" rows={5} value={bio} maxLength={LIMITES.bio} onChange={(e) => setBio(e.target.value)} placeholder="De onde vem, o que busca, qual o seu maior medo…" />
          </Campo>

          <Campo rotulo="Grimório de jogos" id="perfil-jogos" ajuda={`Separe por vírgula · ${jogos.length}/${LIMITES.jogos}`}>
            <textarea id="perfil-jogos" className="dp-input perfil-dp__texto" rows={2} value={jogos} maxLength={LIMITES.jogos} onChange={(e) => setJogos(e.target.value)} placeholder="D&D, Ordem Paranormal, Tormenta20…" />
          </Campo>

          {aviso && (
            <div className={`dp-aviso dp-aviso--${aviso.tipo}`} role={aviso.tipo === "erro" ? "alert" : "status"}>
              {aviso.tipo === "sucesso" && <Check size={18} aria-hidden="true" />} {aviso.mensagem}
            </div>
          )}

          <Botao type="submit" bloco disabled={salvando}><Save size={18} aria-hidden="true" /> {salvando ? "Gravando…" : "Gravar alterações"}</Botao>
        </form>
      </div>
    </div>
  );
}
