import { BookOpen, Building2, Hash, CreditCard, Terminal, PlayCircle } from 'lucide-react';

export default function GuidePage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="border-b border-outline-variant pb-6">
        <h1 className="text-3xl font-bold text-on-surface flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-primary" />
          Guia de Uso e Configuração
        </h1>
        <p className="text-on-surface-variant mt-2 text-lg">
          Siga este passo a passo para configurar o seu ambiente de testes no VisaNet Smart Dashboard, conectando os Emissores aos Cartões de Teste para rotear transações ISO 8583 com sucesso.
        </p>
      </div>

      <div className="relative w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-10 mb-8 overflow-hidden flex items-center justify-between px-12">
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes req-travel {
            0% { left: 12%; opacity: 0; }
            5% { opacity: 1; }
            45% { left: 88%; opacity: 1; }
            50% { opacity: 0; left: 88%; }
            100% { opacity: 0; left: 88%; }
          }
          @keyframes res-travel {
            0% { opacity: 0; left: 88%; }
            50% { opacity: 0; left: 88%; }
            55% { opacity: 1; left: 88%; }
            95% { left: 12%; opacity: 1; }
            100% { opacity: 0; left: 12%; }
          }
          @keyframes processing {
            0%, 40%, 60%, 100% { transform: scale(1); box-shadow: 0 0 20px rgba(168,85,247,0.2); }
            50% { transform: scale(1.1); box-shadow: 0 0 30px rgba(168,85,247,0.8); }
          }
          .animate-req { animation: req-travel 6s infinite ease-in-out; }
          .animate-res { animation: res-travel 6s infinite ease-in-out; }
          .animate-proc { animation: processing 6s infinite ease-in-out; }
        `}} />

        {/* The Path */}
        <div className="absolute top-1/2 left-16 right-16 h-0.5 bg-surface-container -translate-y-1/2 z-0" />

        {/* The Moving Packet - Request */}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 animate-req flex items-center justify-center">
          <div className="w-3 h-3 bg-secondary rounded-full shadow-sm" />
          <span className="absolute -top-6 text-[10px] font-bold text-secondary font-mono tracking-widest bg-surface-container-lowest px-1">ISO:0200</span>
        </div>

        {/* The Moving Packet - Response */}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 animate-res flex items-center justify-center">
          <div className="w-3 h-3 bg-success rounded-full shadow-sm" />
          <span className="absolute top-4 text-[10px] font-bold text-success font-mono tracking-widest bg-surface-container-lowest px-1">ISO:0210</span>
        </div>

        {/* Nodes */}
        <div className="relative z-20 flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-surface-container-low border-2 border-outline flex items-center justify-center shadow-sm">
            <CreditCard className="w-6 h-6 text-on-surface" />
          </div>
          <div className="text-center">
            <span className="text-[11px] font-bold text-on-surface font-mono uppercase block">1. Terminal</span>
            <span className="text-[9px] text-on-surface-variant font-mono">Maquininha</span>
          </div>
        </div>

        <div className="relative z-20 flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-surface-container-low border-2 border-primary/40 flex items-center justify-center shadow-sm">
            <Hash className="w-7 h-7 text-primary" />
          </div>
          <div className="text-center">
            <span className="text-[11px] font-bold text-on-surface font-mono uppercase block">2. VisaNet</span>
            <span className="text-[9px] text-on-surface-variant font-mono">Switcher / BIN</span>
          </div>
        </div>

        <div className="relative z-20 flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-surface-container-low border-2 border-warning/40 flex items-center justify-center shadow-sm">
            <Terminal className="w-7 h-7 text-warning" />
          </div>
          <div className="text-center">
            <span className="text-[11px] font-bold text-on-surface font-mono uppercase block">3. Gateway</span>
            <span className="text-[9px] text-on-surface-variant font-mono">Kafka / API</span>
          </div>
        </div>

        <div className="relative z-20 flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-surface-container-low border-2 border-secondary/40 flex items-center justify-center shadow-sm animate-proc">
            <Building2 className="w-7 h-7 text-secondary" />
          </div>
          <div className="text-center">
            <span className="text-[11px] font-bold text-on-surface font-mono uppercase block">4. Emissor</span>
            <span className="text-[9px] text-on-surface-variant font-mono">Autorizador</span>
          </div>
        </div>
      </div>

      {/* Step 1 */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-secondary-container p-2 rounded-lg border border-secondary/40">
            <Building2 className="w-5 h-5 text-secondary" />
          </div>
          <h2 className="text-xl font-bold text-on-surface">1. Aba Emissores (Criando o Banco)</h2>
        </div>
        <p className="text-on-surface-variant mb-4">
          Tudo começa na tela de Emissores. Aqui você cria os "Bancos" que vão aprovar ou negar as compras.
        </p>
        <ul className="space-y-3 text-sm text-on-surface ml-4 list-disc marker:text-secondary">
          <li>No menu lateral esquerdo, clique em <strong>Emissores</strong>.</li>
          <li>Você verá uma tabela com todos os bancos disponíveis. Para adicionar um novo, clique no botão roxo superior <strong>Novo Emissor</strong>.</li>
          <li>Preencha o nome do banco (Ex: <em>Banco Orion</em>), defina um ID curto (Ex: <em>ORION</em>) e escolha como ele se conecta.</li>
          <li>Depois de salvo, ele aparecerá na tabela. Você pode usar o <strong>Interruptor (Toggle)</strong> na coluna Status para ligar (Online) ou desligar (Offline) o banco em tempo real!</li>
        </ul>
      </section>

      {/* Step 2 */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-primary-container p-2 rounded-lg border border-primary/40">
            <Hash className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-on-surface">2. Aba Switching (Cadastrando o BIN)</h2>
        </div>
        <p className="text-on-surface-variant mb-4">
          Agora precisamos dizer ao sistema quais cartões pertencem ao banco que você acabou de criar. Fazemos isso através do BIN (os 6 primeiros números do cartão).
        </p>
        <ul className="space-y-3 text-sm text-on-surface ml-4 list-disc marker:text-primary">
          <li>Navegue até a aba <strong>Switching (BINs)</strong> no menu.</li>
          <li>Clique no botão <strong>Configurar Novo BIN</strong>.</li>
          <li>Digite os 6 primeiros números que vão representar os cartões desse banco (Ex: <em>400102</em>).</li>
          <li>No campo de Seleção Dinâmica logo abaixo, escolha o Emissor que você criou no Passo 1.</li>
          <li>Clique em Salvar. Pronto! Qualquer cartão que começar com 400102 será roteado automaticamente para o Banco Orion.</li>
        </ul>
      </section>

      {/* Step 3 */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-success-container p-2 rounded-lg border border-success/40">
            <CreditCard className="w-5 h-5 text-success" />
          </div>
          <h2 className="text-xl font-bold text-on-surface">3. Aba Simulador de Cartões (O Teste)</h2>
        </div>
        <p className="text-on-surface-variant mb-4">
          É aqui que a brincadeira começa. Vamos gerar um cartão falso e simular situações reais do dia a dia.
        </p>
        <ul className="space-y-3 text-sm text-on-surface ml-4 list-disc marker:text-success">
          <li>Acesse a tela <strong>Simulador de Cartões</strong>.</li>
          <li>Ao adicionar um cartão, certifique-se de que os 6 primeiros números batem com o BIN cadastrado no Passo 2.</li>
          <li>O cartão aparecerá na tela no formato visual de um cartão de crédito.</li>
          <li><strong>Laboratório de Caos (Chaos Lab):</strong> Clique nas opções do cartão para abrir o painel de injeção de falhas. Você pode usar os botões para forçar um erro de "Cartão Bloqueado", simular "Falta de Saldo", ou configurar um Atraso (Timeout) para ver como a maquininha reage à lentidão!</li>
        </ul>
      </section>

      {/* Step 4 */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-warning-container p-2 rounded-lg border border-warning/40">
            <Terminal className="w-5 h-5 text-warning" />
          </div>
          <h2 className="text-xl font-bold text-on-surface">4. Aba Monitor de Tráfego (Log de Rede)</h2>
        </div>
        <p className="text-on-surface-variant mb-4">
          Enquanto as compras acontecem no sistema (ou quando você dispara um teste), você pode acompanhar tudo como um radar de tráfego.
        </p>
        <ul className="space-y-3 text-sm text-on-surface ml-4 list-disc marker:text-warning">
          <li>Deixe a aba <strong>Monitor de Tráfego</strong> aberta.</li>
          <li>Toda transação que passar pela VisaNet aparecerá em tempo real na tabela principal.</li>
          <li>Você verá o status imediato (Aprovado com a bolinha verde, ou Negado com a bolinha vermelha).</li>
          <li>Clicando em uma transação, uma gaveta lateral vai abrir mostrando as "entranhas" da mensagem: todos os dados lidos do cartão e as regras de aprovação.</li>
        </ul>
      </section>

      {/* Step 5 */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-surface-container-high p-2 rounded-lg border border-outline-variant">
            <PlayCircle className="w-5 h-5 text-on-surface-variant" />
          </div>
          <h2 className="text-xl font-bold text-on-surface">5. Dashboard e Fechamento</h2>
        </div>
        <p className="text-on-surface-variant mb-4">
          Para finalizar o ciclo do dia a dia de pagamentos, existem duas telas focadas em gestão de alto nível.
        </p>
        <ul className="space-y-3 text-sm text-on-surface ml-4 list-disc marker:text-on-surface-variant">
          <li><strong>Dashboard Principal:</strong> A primeira tela do sistema exibe gráficos dinâmicos. Nela, você visualiza em tempo real o Volume Financeiro das transações que processamos hoje e a Taxa de Aprovação geral da rede.</li>
          <li><strong>Fechamento de Lote:</strong> No fim do dia, acesse esta aba para consultar todos os lotes compensados e visualizar relatórios financeiros das conciliações processadas entre as bandeiras.</li>
        </ul>
      </section>
      
    </div>
  );
}
