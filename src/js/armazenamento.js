// Leitura e escrita no localStorage sem quebrar quando ele não está disponível.
export function ler(chave, padrao) {
  try {
    const valor = localStorage.getItem(chave);
    return valor === null ? padrao : JSON.parse(valor);
  } catch {
    return padrao;
  }
}

export function salvar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem armazenamento (modo privado restrito): o estado vale só nesta página.
  }
}

export const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
