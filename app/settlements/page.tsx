'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle, ArrowDownToLine, Building2, CalendarClock, CheckCircle2, Clock, FileInput, FileOutput,
  Inbox, PlayCircle, RefreshCw, Send, XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { MetricCard } from '@/components/MetricCard';
import {
  base2Service, Base2CalendarDay, Base2ClearingFile, Base2JobRun, Base2MerchantSummary, Base2Settlement,
} from '@/services/base2Service';

const REFRESH_MS = 15000;

const brl = (cents: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((cents ?? 0) / 100);

const dateBr = (iso: string | null) => {
  if (!iso) return '—';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
};

const dateTimeBr = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso)) : '—';

const JOB_LABEL: Record<string, string> = {
  visaBase2ClearingIntakeJob: 'Recebimento da compensação',
  visaBase2SettlementDeliveryJob: 'Entrega da liquidação',
};

const TRIGGER_LABEL: Record<string, string> = { agenda: 'agendado', subida: 'na subida', console: 'pelo console' };

type Tone = 'success' | 'warning' | 'error' | 'primary' | 'neutral';

function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const tones: Record<Tone, string> = {
    success: 'bg-success-container text-success border-success/40',
    warning: 'bg-warning-container text-warning border-warning/40',
    error: 'bg-error-container text-error border-error/40',
    primary: 'bg-primary-container text-primary border-primary/40',
    neutral: 'bg-surface-container text-on-surface-variant border-outline-variant',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

function RunStatus({ run }: { run: Base2JobRun | null }) {
  if (!run) return <Badge tone="neutral">nunca rodou</Badge>;
  if (run.status === 'COMPLETED') return <Badge tone="success"><CheckCircle2 className="w-3 h-3" /> concluído</Badge>;
  if (run.status === 'STARTED' || run.status === 'STARTING') {
    return <Badge tone="primary"><RefreshCw className="w-3 h-3 animate-spin" /> rodando</Badge>;
  }
  return <Badge tone="error"><XCircle className="w-3 h-3" /> {run.status.toLowerCase()}</Badge>;
}

function ClearingStatus({ file }: { file: Base2ClearingFile }) {
  if (file.status === 'ACCEPTED') return <Badge tone="success">aceito</Badge>;
  if (file.status === 'REJECTED') return <Badge tone="error">recusado</Badge>;
  return <Badge tone="neutral">ignorado</Badge>;
}

function Section({ title, icon: Icon, action, children }: {
  title: string; icon: React.ComponentType<{ className?: string }>; action?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <section className="m3-card overflow-hidden">
      <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-on-surface flex items-center gap-2">
          <Icon className="w-5 h-5 text-primary" /> {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const th = 'px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant';
const td = 'px-4 py-3 text-sm text-on-surface';

function productLabel(s: Base2Settlement) {
  if (s.product === 'DEBIT') return 'débito';
  if (s.product === 'CREDIT_PARCELADO') return `crédito ${s.installments}x`;
  return 'crédito à vista';
}

export default function Base2MonitorPage() {
  const queryClient = useQueryClient();
  const [onlyActivity, setOnlyActivity] = useState(true);
  const [selectedDay, setSelectedDay] = useState<Base2CalendarDay | null>(null);
  const [selectedMerchant, setSelectedMerchant] = useState<Base2MerchantSummary | null>(null);

  const live = { refetchInterval: REFRESH_MS };
  const overview = useQuery({ queryKey: ['base2', 'overview'], queryFn: base2Service.overview, ...live });
  const calendar = useQuery({ queryKey: ['base2', 'calendar'], queryFn: base2Service.calendar, ...live });
  const clearing = useQuery({ queryKey: ['base2', 'clearing'], queryFn: () => base2Service.clearingFiles(15), ...live });
  const delivered = useQuery({ queryKey: ['base2', 'delivered'], queryFn: () => base2Service.settlementFiles(15), ...live });
  const runs = useQuery({
    queryKey: ['base2', 'runs', onlyActivity],
    queryFn: () => base2Service.runs(onlyActivity, 25),
    ...live,
  });
  const details = useQuery({
    queryKey: ['base2', 'details', selectedDay?.settlementDate, selectedDay?.status],
    queryFn: () => base2Service.settlements({
      settlementDate: selectedDay!.settlementDate, status: selectedDay!.status, limit: 200,
    }),
    enabled: !!selectedDay,
  });

  const ammfMerchants = useQuery({ queryKey: ['base2', 'ammf-merchants'], queryFn: base2Service.ammfMerchants, ...live });
  const ammfRejections = useQuery({ queryKey: ['base2', 'ammf-rejections'], queryFn: () => base2Service.ammfRejections(30), ...live });
  const merchants = useQuery({ queryKey: ['base2', 'merchants'], queryFn: base2Service.merchantSummary, ...live });
  const merchantDetails = useQuery({
    queryKey: ['base2', 'merchant-details', selectedMerchant?.merchantTaxId],
    queryFn: () => base2Service.settlements({ merchant: selectedMerchant!.merchantTaxId ?? '', limit: 200 }),
    enabled: !!selectedMerchant?.merchantTaxId,
  });

  const runJob = useMutation({
    mutationFn: (job: 'intake' | 'delivery') => base2Service.run(job),
    onSuccess: (r) => {
      if (r.status === 'COMPLETED') toast.success(r.summary || 'Concluído');
      else toast.error(r.summary || r.status);
      queryClient.invalidateQueries({ queryKey: ['base2'] });
    },
    onError: (e: { message?: string }) => toast.error(e?.message ?? 'Falha ao executar o job'),
  });

  const o = overview.data;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Cabeçalho */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <h1 className="text-2xl font-bold text-on-surface flex items-center gap-3">
            <CalendarClock className="w-7 h-7 text-primary" /> Liquidação Base II
          </h1>
          <p className="text-sm text-on-surface-variant mt-2 max-w-3xl">
            A Visa simulada recebe a compensação que a adquirente deixa no outbox, agenda a liquidação de cada venda
            (intercâmbio pela tabela da Visa; crédito em D+27, débito no dia, sempre em dia útil) e entrega o arquivo na
            pasta de entrada da adquirente no dia da liquidação. A apresentação captura a autorização 0100 (é aqui que o
            portador é cobrado). Atualiza a cada {REFRESH_MS / 1000} s.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => runJob.mutate('intake')}
            disabled={runJob.isPending}
            className="px-4 py-2.5 rounded-full border border-outline text-primary font-medium text-sm flex items-center gap-2 hover:bg-primary-container disabled:opacity-50"
          >
            <FileInput className="w-4 h-4" /> Receber compensação agora
          </button>
          <button
            onClick={() => runJob.mutate('delivery')}
            disabled={runJob.isPending}
            className="px-4 py-2.5 rounded-full bg-primary text-white font-medium text-sm flex items-center gap-2 hover:bg-primary/90 disabled:opacity-50"
          >
            {runJob.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Entregar liquidações vencidas
          </button>
        </div>
      </div>

      {overview.isError && (
        <div className="bg-error-container border border-error/40 text-error rounded-xl p-4 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Sem resposta do visanet-admin-backend (/api/v1/base2). O serviço está no ar?
        </div>
      )}
      {o && o.salesFromUnregisteredMerchants > 0 && (
        <div className="bg-warning-container border border-warning/40 text-warning rounded-xl p-4 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          {o.salesFromUnregisteredMerchants} venda(s) apresentada(s) de lojista sem cadastro na Visa (AMMF).
        </div>
      )}
      {o && o.presentedWithoutAuthorization > 0 && (
        <div className="bg-warning-container border border-warning/40 text-warning rounded-xl p-4 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          {o.presentedWithoutAuthorization} venda(s) apresentada(s) na compensação sem autorização aberta. Na Visa real a
          apresentação sem autorização fica sujeita a chargeback.
        </div>
      )}
      {o && !o.enabled && (
        <div className="bg-warning-container border border-warning/40 text-warning rounded-xl p-4 text-sm">
          Batch desligado (visanet.base2.enabled=false): nada é recebido nem entregue automaticamente.
        </div>
      )}

      {/* Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Agendado (líquido a liquidar)"
          value={o ? brl(o.scheduled.netCents) : '—'}
          icon={Clock}
          colorClass="text-primary"
          isLoading={overview.isLoading}
          trend={o ? `${o.scheduled.count} venda(s); próxima em ${dateBr(o.nextSettlementDate)}` : undefined}
          trendUp
        />
        <MetricCard
          title="Vencido, aguardando entrega"
          value={o ? brl(o.dueNow.netCents) : '—'}
          icon={ArrowDownToLine}
          colorClass={o && o.dueNow.count > 0 ? 'text-warning' : 'text-success'}
          isLoading={overview.isLoading}
          trend={o ? `${o.dueNow.count} venda(s); próxima entrega ${dateTimeBr(o.nextDelivery)}` : undefined}
          trendUp={!o || o.dueNow.count === 0}
        />
        <MetricCard
          title="Entregue hoje (líquido)"
          value={o ? brl(o.deliveredToday.netCents) : '—'}
          icon={Inbox}
          colorClass="text-success"
          isLoading={overview.isLoading}
          trend={o ? `${o.deliveredToday.count} venda(s); intercâmbio ${brl(o.deliveredToday.interchangeCents)}` : undefined}
          trendUp
        />
        <MetricCard
          title="Falhas dos jobs (24 h)"
          value={o ? o.failedRunsLast24h : '—'}
          icon={AlertTriangle}
          colorClass={o && (o.failedRunsLast24h > 0 || o.clearingFilesByStatus.REJECTED) ? 'text-error' : 'text-success'}
          isLoading={overview.isLoading}
          trend={o
            ? `compensações: ${o.clearingFilesByStatus.ACCEPTED ?? 0} aceita(s), ${o.clearingFilesByStatus.REJECTED ?? 0} recusada(s)`
            : undefined}
          trendUp={!o || (o.failedRunsLast24h === 0 && !o.clearingFilesByStatus.REJECTED)}
        />
      </div>

      {/* Jobs */}
      {o && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[
            { run: o.lastIntake, title: 'Recebimento da compensação', cron: o.intakeCron, next: o.nextIntake, dir: o.outboxDir, dirLabel: 'lê de' },
            { run: o.lastDelivery, title: 'Entrega da liquidação', cron: o.deliveryCron, next: o.nextDelivery, dir: o.inboxDir, dirLabel: 'grava em' },
          ].map((j) => (
            <div key={j.title} className="m3-card p-5 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-on-surface flex items-center gap-2">
                  <PlayCircle className="w-4 h-4 text-primary" /> {j.title}
                </h3>
                <RunStatus run={j.run} />
              </div>
              <p className="text-sm text-on-surface-variant">
                Última: {dateTimeBr(j.run?.startTime ?? null)}
                {j.run?.trigger ? ` (${TRIGGER_LABEL[j.run.trigger] ?? j.run.trigger})` : ''} · próxima: {dateTimeBr(j.next)}
                <span className="text-outline"> · cron {j.cron}</span>
              </p>
              {j.run?.summary && <p className="text-sm text-on-surface">{j.run.summary}</p>}
              <p className="text-[11px] text-outline font-mono break-all">{j.dirLabel} {j.dir}</p>
            </div>
          ))}
        </div>
      )}

      {/* Calendário */}
      <Section
        title="Calendário de liquidação"
        icon={CalendarClock}
        action={<span className="text-xs text-on-surface-variant">agendadas e entregues nos últimos 30 dias · clique para ver as vendas</span>}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className={th}>Data de liquidação</th>
                <th className={th}>Situação</th>
                <th className={`${th} text-right`}>Vendas</th>
                <th className={`${th} text-right`}>Bruto</th>
                <th className={`${th} text-right`}>Intercâmbio</th>
                <th className={`${th} text-right`}>Líquido à adquirente</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {(calendar.data ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className={`${td} text-center text-outline italic py-8`}>Nenhuma liquidação agendada ou entregue.</td>
                </tr>
              )}
              {(calendar.data ?? []).map((d) => {
                const selected = selectedDay?.settlementDate === d.settlementDate && selectedDay?.status === d.status;
                return (
                  <tr
                    key={d.settlementDate + d.status}
                    onClick={() => setSelectedDay(selected ? null : d)}
                    className={`cursor-pointer hover:bg-surface-container ${selected ? 'bg-primary-container/40' : ''}`}
                  >
                    <td className={`${td} font-semibold`}>{dateBr(d.settlementDate)}</td>
                    <td className={td}>
                      {d.status === 'DELIVERED' ? <Badge tone="success">entregue</Badge> : <Badge tone="warning">agendada</Badge>}
                    </td>
                    <td className={`${td} text-right`}>{d.count}</td>
                    <td className={`${td} text-right`}>{brl(d.grossCents)}</td>
                    <td className={`${td} text-right text-error`}>− {brl(d.interchangeCents)}</td>
                    <td className={`${td} text-right font-semibold`}>{brl(d.netCents)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {selectedDay && (
          <div className="border-t border-outline-variant bg-surface-container-low">
            <p className="px-5 pt-4 text-sm font-semibold text-on-surface">
              Vendas de {dateBr(selectedDay.settlementDate)} ({selectedDay.status === 'DELIVERED' ? 'entregues' : 'agendadas'})
            </p>
            <div className="overflow-x-auto p-3">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th className={th}>ARN</th>
                    <th className={th}>Lojista</th>
                    <th className={th}>Cartão (produto Visa)</th>
                    <th className={th}>Produto</th>
                    <th className={th}>MCC</th>
                    <th className={th}>Regra</th>
                    <th className={`${th} text-right`}>Bruto</th>
                    <th className={`${th} text-right`}>Taxa</th>
                    <th className={`${th} text-right`}>Intercâmbio</th>
                    <th className={th}>Autorização</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {details.isLoading && (
                    <tr><td colSpan={10} className={`${td} text-center`}><RefreshCw className="w-4 h-4 animate-spin inline" /></td></tr>
                  )}
                  {(details.data ?? []).map((s) => (
                    <tr key={s.id}>
                      <td className={`${td} font-mono text-xs`}>{s.arn}</td>
                      <td className={`${td} text-xs`}>{s.merchantName ?? '—'}<p className="font-mono text-outline">{s.merchantTaxId ?? ''}</p></td>
                      <td className={`${td} font-mono text-xs`}>
                        {s.account.slice(0, 6)}…{s.account.slice(-4)} <span className="text-outline">({s.visaProductId ?? '?'})</span>
                      </td>
                      <td className={td}>{productLabel(s)}</td>
                      <td className={td}>{s.mcc}</td>
                      <td className={`${td} text-xs`}>{s.interchangeRule}</td>
                      <td className={`${td} text-right`}>{brl(s.grossCents)}</td>
                      <td className={`${td} text-right`}>{Number(s.interchangeRate).toFixed(2)}%</td>
                      <td className={`${td} text-right`}>{brl(s.interchangeCents)}</td>
                      <td className={td}>
                        {s.authorizationCaptured
                          ? <Badge tone="success">capturada</Badge>
                          : <Badge tone="warning">sem autorização</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Section>

      {/* Por lojista */}
      <Section title="Por lojista" icon={Building2}
        action={<span className="text-xs text-on-surface-variant">a Visa paga a adquirente; aqui é quanto cada lojista apresentou · clique para ver as vendas</span>}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className={th}>Lojista</th><th className={th}>Cadastro AMMF</th>
                <th className={`${th} text-right`}>Vendas</th><th className={`${th} text-right`}>Agendado</th>
                <th className={`${th} text-right`}>Entregue</th><th className={`${th} text-right`}>Intercâmbio</th>
                <th className={`${th} text-right`}>Sem autorização</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {(merchants.data ?? []).length === 0 && (
                <tr><td colSpan={7} className={`${td} text-center text-outline italic py-8`}>Nenhuma venda apresentada.</td></tr>
              )}
              {(merchants.data ?? []).map((m) => {
                const selected = selectedMerchant?.merchantTaxId === m.merchantTaxId;
                return (
                  <tr key={m.merchantTaxId ?? 'sem'} onClick={() => setSelectedMerchant(selected ? null : m)}
                    className={`cursor-pointer hover:bg-surface-container ${selected ? 'bg-primary-container/40' : ''}`}>
                    <td className={td}>
                      <p className="font-semibold">{m.merchantName ?? 'sem identificação (venda antiga)'}</p>
                      <p className="text-[11px] font-mono text-on-surface-variant">{m.merchantTaxId ?? '—'}{m.merchantCity ? ` · ${m.merchantCity}` : ''}</p>
                    </td>
                    <td className={td}>
                      {m.registered === true ? <Badge tone="success">cadastrado</Badge>
                        : m.registered === false ? <Badge tone="error">não cadastrado</Badge>
                        : <Badge tone="neutral">não verificado</Badge>}
                    </td>
                    <td className={`${td} text-right`}>{m.sales}</td>
                    <td className={`${td} text-right`}>{brl(m.scheduledGrossCents)}</td>
                    <td className={`${td} text-right`}>{brl(m.deliveredGrossCents)}</td>
                    <td className={`${td} text-right text-error`}>− {brl(m.interchangeCents)}</td>
                    <td className={`${td} text-right`}>{m.withoutAuthorization > 0 ? <Badge tone="warning">{m.withoutAuthorization}</Badge> : 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {selectedMerchant && (
          <div className="border-t border-outline-variant bg-surface-container-low p-3 overflow-x-auto">
            <p className="px-2 pb-2 text-sm font-semibold text-on-surface">Vendas de {selectedMerchant.merchantName ?? selectedMerchant.merchantTaxId}</p>
            <table className="w-full text-left">
              <thead><tr>
                <th className={th}>Liquidação</th><th className={th}>Situação</th><th className={th}>ARN</th><th className={th}>Produto</th>
                <th className={`${th} text-right`}>Bruto</th><th className={`${th} text-right`}>Intercâmbio</th><th className={th}>Autorização</th>
              </tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {(merchantDetails.data ?? []).map((s) => (
                  <tr key={s.id}>
                    <td className={td}>{dateBr(s.settlementDate)}</td>
                    <td className={td}>{s.status === 'DELIVERED' ? <Badge tone="success">entregue</Badge> : <Badge tone="warning">agendada</Badge>}</td>
                    <td className={`${td} font-mono text-xs`}>{s.arn}</td>
                    <td className={td}>{productLabel(s)}</td>
                    <td className={`${td} text-right`}>{brl(s.grossCents)}</td>
                    <td className={`${td} text-right`}>{brl(s.interchangeCents)}</td>
                    <td className={td}>{s.authorizationCaptured ? <Badge tone="success">capturada</Badge> : <Badge tone="warning">sem autorização</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* Cadastro AMMF */}
      <Section title="Cadastro de lojistas na Visa (AMMF)" icon={Building2}
        action={<span className="text-xs text-on-surface-variant">a adquirente manda o TC 50 de cada lojista; a Visa responde ID (aceito) ou RJ (recusado)</span>}>
        <div className="grid grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-outline-variant">
          <div className="overflow-x-auto">
            <p className="px-4 pt-3 text-sm font-semibold text-on-surface">Cadastrados ({(ammfMerchants.data ?? []).length})</p>
            <table className="w-full text-left">
              <thead><tr><th className={th}>Lojista</th><th className={th}>Código AMMF</th><th className={th}>MCC</th><th className={th}>Atualizado</th></tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {(ammfMerchants.data ?? []).length === 0 && (
                  <tr><td colSpan={4} className={`${td} text-center text-outline italic py-6`}>Nenhum lojista cadastrado.</td></tr>
                )}
                {(ammfMerchants.data ?? []).map((m) => (
                  <tr key={m.acquirerBin + m.merchantId}>
                    <td className={td}><p className="font-semibold">{m.legalName}</p><p className="text-[11px] font-mono text-on-surface-variant">{m.taxId} · {m.city}/{m.state}</p></td>
                    <td className={`${td} font-mono text-xs`}>{m.visaAmmfId}</td>
                    <td className={td}>{m.mcc}</td>
                    <td className={`${td} text-xs`}>{dateTimeBr(m.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto">
            <p className="px-4 pt-3 text-sm font-semibold text-on-surface">Recusas recentes (RJ)</p>
            <table className="w-full text-left">
              <thead><tr><th className={th}>Lojista</th><th className={th}>Motivos</th><th className={th}>Quando</th></tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {(ammfRejections.data ?? []).length === 0 && (
                  <tr><td colSpan={3} className={`${td} text-center text-outline italic py-6`}>Nenhuma recusa.</td></tr>
                )}
                {(ammfRejections.data ?? []).map((r) => (
                  <tr key={r.id}>
                    <td className={td}><p className="font-semibold">{r.legalName ?? '—'}</p><p className="text-[11px] font-mono text-on-surface-variant">{r.taxId ?? r.merchantId}</p></td>
                    <td className={`${td} text-xs text-error`}>{r.reasons}</td>
                    <td className={`${td} text-xs`}>{dateTimeBr(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Section>

      <div className="grid grid-cols-1 gap-6">
        {/* Compensações recebidas */}
        <Section title="Compensações recebidas" icon={FileInput}>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className={th}>Arquivo</th>
                  <th className={th}>Situação</th>
                  <th className={`${th} text-right`}>Vendas</th>
                  <th className={`${th} text-right`}>Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {(clearing.data ?? []).length === 0 && (
                  <tr><td colSpan={4} className={`${td} text-center text-outline italic py-8`}>Nenhuma compensação recebida.</td></tr>
                )}
                {(clearing.data ?? []).map((f) => (
                  <tr key={f.id}>
                    <td className={td}>
                      <p className="font-mono text-xs">{f.fileName}</p>
                      <p className="text-[11px] text-on-surface-variant">
                        recebido {dateTimeBr(f.receivedAt)}{f.processingDate ? ` · processamento ${dateBr(f.processingDate)}` : ''}
                      </p>
                      {f.message && (
                        <p className={`text-[11px] ${f.status === 'REJECTED' ? 'text-error' : 'text-outline'}`}>{f.message}</p>
                      )}
                    </td>
                    <td className={td}>
                      <ClearingStatus file={f} />
                      {f.duplicates > 0 && <span className="ml-1"><Badge tone="warning">{f.duplicates} duplicada(s)</Badge></span>}
                    </td>
                    <td className={`${td} text-right`}>{f.salesCount}</td>
                    <td className={`${td} text-right`}>{brl(f.totalCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {/* Liquidações entregues */}
        <Section title="Liquidações entregues" icon={FileOutput}>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className={th}>Arquivo</th>
                  <th className={`${th} text-right`}>Vendas</th>
                  <th className={`${th} text-right`}>Bruto</th>
                  <th className={`${th} text-right`}>Líquido</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {(delivered.data ?? []).length === 0 && (
                  <tr><td colSpan={4} className={`${td} text-center text-outline italic py-8`}>Nenhum arquivo entregue ainda.</td></tr>
                )}
                {(delivered.data ?? []).map((f) => (
                  <tr key={f.id}>
                    <td className={td}>
                      <p className="font-mono text-xs">{f.fileName}</p>
                      <p className="text-[11px] text-on-surface-variant">
                        liquidação {dateBr(f.settlementDate)} · entregue {dateTimeBr(f.deliveredAt)}
                      </p>
                    </td>
                    <td className={`${td} text-right`}>{f.salesCount}</td>
                    <td className={`${td} text-right`}>{brl(f.grossCents)}</td>
                    <td className={`${td} text-right font-semibold`}>{brl(f.netCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>

      {/* Execuções */}
      <Section
        title="Execuções dos jobs (Spring Batch)"
        icon={PlayCircle}
        action={
          <label className="text-xs text-on-surface-variant flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={onlyActivity} onChange={(e) => setOnlyActivity(e.target.checked)} />
            só com movimento ou falha
          </label>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className={th}>#</th>
                <th className={th}>Job</th>
                <th className={th}>Início</th>
                <th className={th}>Situação</th>
                <th className={th}>Resumo</th>
                <th className={`${th} text-right`}>Duração</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {(runs.data ?? []).map((r) => (
                <tr key={r.id}>
                  <td className={`${td} text-outline`}>{r.id}</td>
                  <td className={td}>
                    {JOB_LABEL[r.job] ?? r.job}
                    <p className="text-[11px] text-on-surface-variant">{TRIGGER_LABEL[r.trigger ?? ''] ?? r.trigger}</p>
                  </td>
                  <td className={td}>{dateTimeBr(r.startTime)}</td>
                  <td className={td}><RunStatus run={r} /></td>
                  <td className={`${td} text-xs`}>{r.summary}</td>
                  <td className={`${td} text-right text-xs`}>{r.durationMs != null ? `${r.durationMs} ms` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
