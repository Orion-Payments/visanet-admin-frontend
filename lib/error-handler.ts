/**
 * Utilitário para formatar erros de API e rede em mensagens amigáveis para o usuário.
 * Evita exibir stack traces ou estruturas complexas do Axios/Node.js na interface.
 */
export function getFriendlyErrorMessage(error: any): string {
  if (!error) {
    return 'Ocorreu um erro desconhecido.';
  }

  // Se já for uma string
  if (typeof error === 'string') {
    return error;
  }

  // Se for um objeto, tenta analisar de forma segura
  try {
    const errorStr = JSON.stringify(error);
    const hasConnRefused = 
      error.code === 'ECONNREFUSED' ||
      error.message?.includes('ECONNREFUSED') ||
      error.stack?.includes('ECONNREFUSED') ||
      error.name === 'AggregateError' ||
      errorStr.includes('ECONNREFUSED') ||
      errorStr.includes('connect ECONNREFUSED');

    if (hasConnRefused) {
      return 'O motor de cartões (API) está temporariamente offline ou inacessível. Por favor, verifique se o serviço backend na porta 8883 está em execução.';
    }

    // Se o backend retornou uma propriedade explícita de erro
    if (error.error && typeof error.error === 'string') {
      return error.error;
    }

    // Mensagem de erro simples
    if (error.message && typeof error.message === 'string' && error.message.trim() !== '') {
      // Oculta mensagens contendo stack trace ou erros de SSR internos
      if (error.message.includes('at ') || error.message.includes('AxiosError') || error.message.includes('AggregateError')) {
        return 'Falha de comunicação interna com o servidor de cartões. Por favor, tente novamente em alguns instantes.';
      }
      return error.message;
    }
  } catch (e) {
    // Ignora falhas de stringify
  }

  return 'Falha na comunicação com o servidor de cartões. Tente novamente mais tarde.';
}
