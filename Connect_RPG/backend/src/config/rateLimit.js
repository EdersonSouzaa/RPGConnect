// Limitador de frequência em memória (janela deslizante).
// Adequado para uma única instância do servidor; com várias instâncias seria preciso um armazenamento compartilhado (ex: Redis).
export function criarLimitador({ max, janelaMs }) {
  const registros = new Map(); // chave -> [timestamps]

  const recentes = (chave) => {
    const agora = Date.now();
    const lista = (registros.get(chave) || []).filter((t) => agora - t < janelaMs);
    if (lista.length) registros.set(chave, lista);
    else registros.delete(chave);
    return lista;
  };

  // Limpeza periódica para o Map não crescer indefinidamente
  const limpeza = setInterval(() => {
    for (const chave of registros.keys()) recentes(chave);
  }, janelaMs);
  limpeza.unref();

  return {
    // Retorna true se a chave já atingiu o limite (não registra nada)
    excedeu: (chave) => recentes(chave).length >= max,
    registrar: (chave) => {
      const lista = recentes(chave);
      lista.push(Date.now());
      registros.set(chave, lista);
    },
    // Registra e informa se passou do limite, numa única chamada
    consumir(chave) {
      if (this.excedeu(chave)) return false;
      this.registrar(chave);
      return true;
    },
    limpar: (chave) => registros.delete(chave),
  };
}
