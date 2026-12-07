import { BookOpen, Building2, Hash, CreditCard, Terminal, PlayCircle } from 'lucide-react';

export default function GuidePage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-blue-500" />
          Guia de Uso e Configuração
        </h1>
        <p className="text-slate-400 mt-2 text-lg">
          Siga este passo a passo para configurar o seu ambiente de testes no VisaNet Smart Dashboard, conectando os Emissores aos Cartões de Teste para rotear transações ISO 8583 com sucesso.
        </p>
      </div>

      <div className="relative w-full bg-slate-900 border border-slate-800 rounded-xl p-10 mb-8 overflow-hidden flex items-center justify-between px-12">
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
        <div className="absolute top-1/2 left-16 right-16 h-0.5 bg-slate-800 -translate-y-1/2 z-0" />

        {/* The Moving Packet - Request */}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 animate-req flex items-center justify-center">
          <div className="w-3 h-3 bg-purple-500 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.8)]" />
          <span className="absolute -top-6 text-[10px] font-bold text-purple-400 font-mono tracking-widest bg-slate-900 px-1">ISO:0200</span>
        </div>

        {/* The Moving Packet - Response */}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 animate-res flex items-center justify-center">
          <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.8)]" />
          <span className="absolute top-4 text-[10px] font-bold text-emerald-400 font-mono tracking-widest bg-slate-900 px-1">ISO:0210</span>
        </div>

        {/* Nodes */}
        <div className="relative z-20 flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-slate-950 border-2 border-slate-600 flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.05)]">
            <CreditCard className="w-6 h-6 text-slate-300" />
          </div>
          <div className="text-center">
            <span className="text-[11px] font-bold text-slate-300 font-mono uppercase block">1. Terminal</span>
            <span className="text-[9px] text-slate-500 font-mono">Maquininha</span>
          </div>
        </div>

        <div className="relative z-20 flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-slate-950 border-2 border-blue-500/50 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.2)]">
            <Hash className="w-7 h-7 text-blue-400" />
          </div>
          <div className="text-center">
            <span className="text-[11px] font-bold text-slate-300 font-mono uppercase block">2. VisaNet</span>
            <span className="text-[9px] text-slate-500 font-mono">Switcher / BIN</span>
          </div>
        </div>

        <div className="relative z-20 flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-slate-950 border-2 border-amber-500/50 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.2)]">
            <Terminal className="w-7 h-7 text-amber-400" />
          </div>
          <div className="text-center">
            <span className="text-[11px] font-bold text-slate-300 font-mono uppercase block">3. Gateway</span>
            <span className="text-[9px] text-slate-500 font-mono">Kafka / API</span>
          </div>
        </div>

        <div className="relative z-20 flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-slate-950 border-2 border-purple-500/50 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.2)] animate-proc">
            <Building2 className="w-7 h-7 text-purple-400" />
          </div>
          <div className="text-center">
            <span className="text-[11px] font-bold text-slate-300 font-mono uppercase block">4. Emissor</span>
            <span className="text-[9px] text-slate-500 font-mono">Autorizador</span>
          </div>
        </div>
      </div>

      {/* Step 1 */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-purple-500/20 p-2 rounded-lg border border-purple-500/30">
            <Building2 className="w-5 h-5 text-purple-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-200">1. Aba Emissores (Criando o Banco)</h2>
        </div>
        <p className="text-slate-400 mb-4">
          Tudo começa na tela de Emissores. Aqui você cria os "Bancos" que vão aprovar ou negar as compras.
        </p>
        <ul className="space-y-3 text-sm text-slate-300 ml-4 list-disc marker:text-purple-500">
          <li>No menu lateral esquerdo, clique em <strong>Emissores</strong>.</li>
          <li>Você verá uma tabela com todos os bancos disponíveis. Para adicionar um novo, clique no botão roxo superior <strong>Novo Emissor</strong>.</li>
          <li>Preencha o nome do banco (Ex: <em>Banco Orion</em>), defina um ID curto (Ex: <em>ORION</em>) e escolha como ele se conecta.</li>
          <li>Depois de salvo, ele aparecerá na tabela. Você pode usar o <strong>Interruptor (Toggle)</strong> na coluna Status para ligar (Online) ou desligar (Offline) o banco em tempo real!</li>
        </ul>
      </section>

      {/* Step 2 */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-500/20 p-2 rounded-lg border border-blue-500/30">
            <Hash className="w-5 h-5 text-blue-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-200">2. Aba Switching (Cadastrando o BIN)</h2>
        </div>
        <p className="text-slate-400 mb-4">
          Agora precisamos dizer ao sistema quais cartões pertencem ao banco que você acabou de criar. Fazemos isso através do BIN (os 6 primeiros números do cartão).
        </p>
        <ul className="space-y-3 text-sm text-slate-300 ml-4 list-disc marker:text-blue-500">
          <li>Navegue até a aba <strong>Switching (BINs)</strong> no menu.</li>
          <li>Clique no botão <strong>Configurar Novo BIN</strong>.</li>
          <li>Digite os 6 primeiros números que vão representar os cartões desse banco (Ex: <em>400102</em>).</li>
          <li>No campo de Seleção Dinâmica logo abaixo, escolha o Emissor que você criou no Passo 1.</li>
          <li>Clique em Salvar. Pronto! Qualquer cartão que começar com 400102 será roteado automaticamente para o Banco Orion.</li>
        </ul>
      </section>

      {/* Step 3 */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-emerald-500/20 p-2 rounded-lg border border-emerald-500/30">
            <CreditCard className="w-5 h-5 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-200">3. Aba Simulador de Cartões (O Teste)</h2>
        </div>
        <p className="text-slate-400 mb-4">
          É aqui que a brincadeira começa. Vamos gerar um cartão falso e simular situações reais do dia a dia.
        </p>
        <ul className="space-y-3 text-sm text-slate-300 ml-4 list-disc marker:text-emerald-500">
          <li>Acesse a tela <strong>Simulador de Cartões</strong>.</li>
          <li>Ao adicionar um cartão, certifique-se de que os 6 primeiros números batem com o BIN cadastrado no Passo 2.</li>
          <li>O cartão aparecerá na tela no formato visual de um cartão de crédito.</li>
          <li><strong>Laboratório de Caos (Chaos Lab):</strong> Clique nas opções do cartão para abrir o painel de injeção de falhas. Você pode usar os botões para forçar um erro de "Cartão Bloqueado", simular "Falta de Saldo", ou configurar um Atraso (Timeout) para ver como a maquininha reage à lentidão!</li>
        </ul>
      </section>

      {/* Step 4 */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-amber-500/20 p-2 rounded-lg border border-amber-500/30">
            <Terminal className="w-5 h-5 text-amber-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-200">4. Aba Monitor de Tráfego (Log de Rede)</h2>
        </div>
        <p className="text-slate-400 mb-4">
          Enquanto as compras acontecem no sistema (ou quando você dispara um teste), você pode acompanhar tudo como um radar de tráfego.
        </p>
        <ul className="space-y-3 text-sm text-slate-300 ml-4 list-disc marker:text-amber-500">
          <li>Deixe a aba <strong>Monitor de Tráfego</strong> aberta.</li>
          <li>Toda transação que passar pela VisaNet aparecerá em tempo real na tabela principal.</li>
          <li>Você verá o status imediato (Aprovado com a bolinha verde, ou Negado com a bolinha vermelha).</li>
          <li>Clicando em uma transação, uma gaveta lateral vai abrir mostrando as "entranhas" da mensagem: todos os dados lidos do cartão e as regras de aprovação.</li>
        </ul>
      </section>

      {/* Step 5 */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-slate-500/20 p-2 rounded-lg border border-slate-500/30">
            <PlayCircle className="w-5 h-5 text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-200">5. Dashboard e Fechamento</h2>
        </div>
        <p className="text-slate-400 mb-4">
          Para finalizar o ciclo do dia a dia de pagamentos, existem duas telas focadas em gestão de alto nível.
        </p>
        <ul className="space-y-3 text-sm text-slate-300 ml-4 list-disc marker:text-slate-500">
          <li><strong>Dashboard Principal:</strong> A primeira tela do sistema exibe gráficos dinâmicos. Nela, você visualiza em tempo real o Volume Financeiro das transações que processamos hoje e a Taxa de Aprovação geral da rede.</li>
          <li><strong>Fechamento de Lote:</strong> No fim do dia, acesse esta aba para consultar todos os lotes compensados e visualizar relatórios financeiros das conciliações processadas entre as bandeiras.</li>
        </ul>
      </section>
      
    </div>
  );
}
