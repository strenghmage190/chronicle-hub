/* ==============================================
   BEYONDERS - Utilitário de Troca de Tema
   Função para mudar a cor do jogador dinamicamente
   ============================================== */

/**
 * Muda a cor do tema do jogador em todo o site
 * @param cor - Cor em formato hexadecimal (#RRGGBB)
 * @example
 * mudarTemaJogador('#8a0303'); // Carmesim
 * mudarTemaJogador('#ffffff'); // Branco
 * mudarTemaJogador('#d4af37'); // Dourado
 */
export function mudarTemaJogador(cor: string): void {
    document.querySelector<HTMLElement>(".beyonders-sheet")?.style.setProperty('--cor-tema-jogador', cor);

    // Salva no localStorage para persistência
    try {
        localStorage.setItem('beyonders-tema-cor', cor);
    } catch (e) {
        console.warn('Não foi possível salvar a cor do tema:', e);
    }
}

/**
 * Carrega a cor do tema salva anteriormente
 * @returns A cor salva ou null se não houver
 */
export function carregarTemaSalvo(): string | null {
    try {
        return localStorage.getItem('beyonders-tema-cor');
    } catch (e) {
        return null;
    }
}

/**
 * Aplica a cor do tema baseado no caminho Beyonder do personagem
 * @param pathwayColor - Cor do caminho (pathwayColor do character)
 */
export function aplicarTemaDoCaminho(pathwayColor?: string): void {
    if (pathwayColor) {
        mudarTemaJogador(pathwayColor);
    }
}

/**
 * Cores pré-definidas dos caminhos Beyonder
 */
export const CORES_CAMINHOS = {
    // Principais
    'Éon Eterno': '#ffffff',
    'Roda da Fortuna': '#ffffff',
    'Erro': '#8a0303',
    'Ladrão': '#8a0303',
    'Vidente': '#4b0082',
    'Tolo': '#d4af37',
    'Porta': '#1a1a1a',
    'Espectador': '#5c7c55',
    'Leitor': '#8b4513',
    'Marinheiro': '#1e3a8a',
    'Sol': '#fbbf24',
    'Lua': '#a855f7',
    'Abismo': '#7f1d1d',
    'Morto-Vivo': '#059669',
    'Caçador': '#dc2626',
    'Guerreiro': '#f97316',
    'Juiz': '#3b82f6',
    'Abjeto': '#84cc16',
    'Prisioneiro': '#6b7280',
    'Sábio Branco': '#e5e7eb',
    'Enigma': '#c026d3',
    'Dríade': '#22c55e',
    // Fallback
    'default': '#ffffff'
} as const;

/**
 * Obtém a cor baseado no nome do caminho
 */
export function obterCorDoCaminho(pathwayName: string): string {
    return CORES_CAMINHOS[pathwayName as keyof typeof CORES_CAMINHOS] || CORES_CAMINHOS.default;
}

/**
 * Inicializa o tema ao carregar a página
 * Deve ser chamado no componente raiz (App.tsx ou index.tsx)
 */
export function inicializarTema(): void {
    // Tenta carregar cor salva
    const corSalva = carregarTemaSalvo();
    if (corSalva) {
        mudarTemaJogador(corSalva);
    }
    // Se não houver cor salva, usa o padrão (branco) definido no CSS
}
