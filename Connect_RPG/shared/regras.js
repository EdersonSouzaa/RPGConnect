// =====================================================
// REGRAS COMPARTILHADAS ENTRE FRONTEND E BACKEND
// =====================================================
// Fonte única dos limites e validações de dados. O backend (Node) e o frontend (Vite)
// importam este mesmo arquivo: mudar uma regra aqui muda nos dois lados ao mesmo tempo.
// O servidor continua sendo quem decide (o frontend só valida antes, para avisar o usuário mais rápido).
// Sem dependências: JavaScript puro, roda no navegador e no Node.

export const LIMITES = Object.freeze({
  nomeMin: 2,
  nomeMax: 50,
  emailMax: 120,
  senhaMin: 8,
  senhaMax: 72, // limite do bcrypt
  bioMax: 500,
  jogosMax: 300,
  mensagemMax: 2000,
  grupoNomeMax: 60,
  grupoMinParticipantes: 3, // além de quem cria o grupo
  grupoMaxParticipantes: 50,
  favoritosMax: 3,
});

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizarEmail = (email) => (typeof email === "string" ? email.trim().toLowerCase() : "");

// Cada validação devolve a mensagem de erro (texto para o usuário) ou null se estiver tudo certo
export const validarNome = (nome) => {
  const n = typeof nome === "string" ? nome.trim() : "";
  return n.length < LIMITES.nomeMin || n.length > LIMITES.nomeMax
    ? `O nome deve ter entre ${LIMITES.nomeMin} e ${LIMITES.nomeMax} caracteres.`
    : null;
};

export const validarEmail = (email) => {
  const e = normalizarEmail(email);
  return !EMAIL_REGEX.test(e) || e.length > LIMITES.emailMax ? "Informe um e-mail válido." : null;
};

export const validarSenha = (senha) => {
  const s = typeof senha === "string" ? senha : "";
  return s.length < LIMITES.senhaMin || s.length > LIMITES.senhaMax
    ? `A senha deve ter entre ${LIMITES.senhaMin} e ${LIMITES.senhaMax} caracteres.`
    : null;
};

export const validarBio = (bio) =>
  typeof bio === "string" && bio.trim().length > LIMITES.bioMax ? `A biografia pode ter no máximo ${LIMITES.bioMax} caracteres.` : null;

export const validarJogos = (jogos) =>
  typeof jogos === "string" && jogos.trim().length > LIMITES.jogosMax ? `O grimório de jogos pode ter no máximo ${LIMITES.jogosMax} caracteres.` : null;

export const validarMensagem = (conteudo) => {
  const c = typeof conteudo === "string" ? conteudo.trim() : "";
  if (!c) return "A mensagem não pode ser vazia.";
  if (c.length > LIMITES.mensagemMax) return `A mensagem passa do limite de ${LIMITES.mensagemMax} caracteres.`;
  return null;
};

export const validarNomeGrupo = (nome) => {
  const n = typeof nome === "string" ? nome.trim() : "";
  return n.length < 1 || n.length > LIMITES.grupoNomeMax ? `O nome do grupo deve ter entre 1 e ${LIMITES.grupoNomeMax} caracteres.` : null;
};
