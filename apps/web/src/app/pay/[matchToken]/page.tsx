'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatVnd } from '@smash-bill/shared';
import { Check, Copy, MapPin } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { BrandLogo } from '../../../components/brand-logo';
import { ThemeToggle } from '../../../components/theme-toggle';

type PaymentStatus = 'UNPAID' | 'CLAIMED' | 'PAID';

interface MatchBillPlayer {
  id: string;
  name: string;
  code: string;
  isGuest: boolean;
  roleLabel: string;
  amountOwed: number;
  depositDeducted: number;
  status: PaymentStatus;
}

const DEMO_EXPENSES = [
  { id: 'e1', label: 'Tiền sân (2 sân × 2 tiếng)', amount: 240_000 },
  { id: 'e2', label: 'Cầu Hải Yến xanh (1 ống)', amount: 130_000 },
  { id: 'e3', label: 'Trà đá & nước suối', amount: 30_000 },
];

const INITIAL_BILL_PLAYERS: MatchBillPlayer[] = [
  {
    id: 'bp1',
    name: 'Đức Anh',
    code: 'DUCANH',
    isGuest: true,
    roleLabel: 'Khách giao lưu',
    amountOwed: 67_000,
    depositDeducted: 0,
    status: 'UNPAID',
  },
  {
    id: 'bp2',
    name: 'Trần Khánh',
    code: 'KHANH',
    isGuest: true,
    roleLabel: 'Khách giao lưu',
    amountOwed: 67_000,
    depositDeducted: 0,
    status: 'UNPAID',
  },
  {
    id: 'bp3',
    name: 'Hoàng Bảo Long',
    code: 'BAOLONG',
    isGuest: false,
    roleLabel: 'Thành viên CLB',
    amountOwed: 67_000,
    depositDeducted: 0,
    status: 'UNPAID',
  },
  {
    id: 'bp4',
    name: 'Lê Thu Hà',
    code: 'THUHA',
    isGuest: false,
    roleLabel: 'Thành viên CLB',
    amountOwed: 67_000,
    depositDeducted: 0,
    status: 'CLAIMED',
  },
  {
    id: 'bp5',
    name: 'Trần Hoàng Nam',
    code: 'HOANGNAM',
    isGuest: false,
    roleLabel: 'Thành viên CLB',
    amountOwed: 67_000,
    depositDeducted: 0,
    status: 'PAID',
  },
  {
    id: 'bp6',
    name: 'Nguyễn Minh Quân',
    code: 'MINHQUAN',
    isGuest: false,
    roleLabel: 'Chủ sân',
    amountOwed: 67_000,
    depositDeducted: 0,
    status: 'PAID',
  },
];

const HOST_BANK = {
  shortName: 'Vietcombank',
  bin: '970436',
  accountNo: '0071001234567',
  accountName: 'NGUYEN MINH QUAN',
};

function getStatusBadge(status: PaymentStatus): {
  label: string;
  variant: NonNullable<BadgeProps['variant']>;
} {
  switch (status) {
    case 'PAID':
      return { label: 'Đã đóng', variant: 'success' };
    case 'CLAIMED':
      return { label: 'Chờ xác nhận', variant: 'soft' };
    case 'UNPAID':
      return { label: 'Chưa đóng', variant: 'warning' };
  }
}

export default function PublicMatchPayPage() {
  const params = useParams<{ matchToken: string }>();
  const matchToken = params?.matchToken ?? 'saomai-t5';

  const [players, setPlayers] = useState<MatchBillPlayer[]>(INITIAL_BILL_PLAYERS);
  const [selectedId, setSelectedId] = useState<string>('bp1');
  const [copiedField, setCopiedField] = useState<'account' | 'syntax' | 'link' | null>(null);

  const totalCost = DEMO_EXPENSES.reduce((sum, item) => sum + item.amount, 0);
  const perPlayerShare = Math.ceil(totalCost / players.length / 1000) * 1000;
  const fundSurplus = Math.max(0, perPlayerShare * players.length - totalCost);

  const selectedPlayer = players.find((p) => p.id === selectedId) ?? players[0];
  const amountToPay = Math.max(
    0,
    (selectedPlayer?.amountOwed ?? perPlayerShare) - (selectedPlayer?.depositDeducted ?? 0),
  );
  const transferSyntax = `SB SAOMAI ${selectedPlayer?.code ?? 'KHACH'} 1126`;
  const vietQrUrl = `https://img.vietqr.io/image/${HOST_BANK.bin}-${HOST_BANK.accountNo}-compact2.png?amount=${amountToPay}&addInfo=${encodeURIComponent(transferSyntax)}&accountName=${encodeURIComponent(HOST_BANK.accountName)}`;

  async function copyText(text: string, field: 'account' | 'syntax' | 'link') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Ignore clipboard error
    }
  }

  function handleClaimTransferred(playerId: string) {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === playerId && p.status === 'UNPAID' ? { ...p, status: 'CLAIMED' } : p,
      ),
    );
  }

  const paidOrClaimedCount = players.filter((p) => p.status !== 'UNPAID').length;

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Sticky Frosted Public Topbar */}
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card p-1 shadow-tile">
              <BrandLogo alt="SmashBill" size={26} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-foreground">
                  Smash<span className="text-primary">Bill</span>
                </span>
                <Badge variant="info" className="hidden sm:inline-flex">
                  Không cần đăng nhập
                </Badge>
              </div>
              <p className="font-mono text-[11px] text-muted-foreground">#{matchToken}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                copyText(
                  typeof window !== 'undefined' ? window.location.href : `/pay/${matchToken}`,
                  'link',
                )
              }
              className="hidden sm:inline-flex"
            >
              {copiedField === 'link' ? (
                <Check className="text-success" aria-hidden="true" />
              ) : (
                <Copy aria-hidden="true" />
              )}
              <span>{copiedField === 'link' ? 'Đã chép link' : 'Chép link Zalo'}</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Match Summary Hero */}
        <Card aria-labelledby="public-bill-heading">
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <Badge variant="soft">Đã chốt sổ • {players.length} người</Badge>
                <h1
                  id="public-bill-heading"
                  className="mt-2.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl"
                >
                  Giao lưu tối Thứ 5 • Sân Sao Mai
                </h1>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Phú Nhuận, TP.HCM • Host: Nguyễn Minh Quân</span>
                </p>
              </div>

              <div className="rounded-xl bg-primary-soft px-4 py-3 text-left sm:text-right">
                <p className="text-xs font-medium text-primary">Mỗi người đóng</p>
                <p className="mt-0.5 font-mono text-2xl font-extrabold whitespace-nowrap text-primary tabular-nums">
                  {formatVnd(perPlayerShare)}
                </p>
              </div>
            </div>

            {/* Clean Receipt Breakdown */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-border/70 pt-4 sm:grid-cols-4">
              {DEMO_EXPENSES.map((exp) => (
                <div key={exp.id} className="rounded-tile bg-secondary/60 p-3">
                  <p className="truncate text-[11px] text-muted-foreground">{exp.label}</p>
                  <p className="mt-0.5 font-mono text-sm font-bold whitespace-nowrap text-foreground tabular-nums">
                    {formatVnd(exp.amount)}
                  </p>
                </div>
              ))}
              <div className="rounded-tile bg-success-soft p-3">
                <p className="truncate text-[11px] text-on-success-soft">
                  Dư quỹ ({formatVnd(totalCost)})
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold whitespace-nowrap text-success tabular-nums">
                  +{formatVnd(fundSurplus)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Master-Detail: Player Selector + VietQR Checkout */}
        <main className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card aria-labelledby="select-player-heading" className="lg:col-span-7">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle id="select-player-heading">1. Chọn tên của bạn</CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Chạm đúng tên để lấy mã VietQR cá nhân.
                </p>
              </div>
              <Badge variant="secondary" className="font-mono tabular-nums">
                {paidOrClaimedCount}/{players.length} đã đóng
              </Badge>
            </CardHeader>

            <CardContent>
              <ul className="space-y-2">
                {players.map((player) => {
                  const isSelected = player.id === selectedPlayer?.id;
                  const badge = getStatusBadge(player.status);

                  return (
                    <li key={player.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedId(player.id)}
                        className={cn(
                          'flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-3 rounded-tile border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [touch-action:manipulation]',
                          isSelected
                            ? 'border-border-strong bg-primary-soft/60'
                            : 'border-border/80 bg-card hover:bg-secondary/50',
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold text-foreground">
                              {player.name}
                            </span>
                            {player.isGuest && <Badge variant="info">Vãng lai</Badge>}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">{player.roleLabel}</p>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                          <span className="font-mono text-sm font-bold whitespace-nowrap text-foreground tabular-nums">
                            {formatVnd(player.amountOwed)}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          <aside className="lg:col-span-5">
            <Card aria-labelledby="guest-vietqr-heading" className="lg:sticky lg:top-24">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
                <div>
                  <p className="text-xs text-muted-foreground">2. Mã VietQR cá nhân</p>
                  <CardTitle id="guest-vietqr-heading" className="mt-0.5">
                    {selectedPlayer?.name}
                  </CardTitle>
                </div>
                <Badge variant="info" className="font-mono">
                  {HOST_BANK.shortName}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-4">
                {selectedPlayer?.status === 'PAID' ? (
                  <Alert variant="success" className="p-6 text-center">
                    <p className="text-base font-bold">
                      Đã thanh toán đủ {formatVnd(selectedPlayer.amountOwed)}
                    </p>
                    <p className="mt-1 text-xs opacity-85">
                      Chủ sân đã xác nhận khoản chuyển khoản của bạn.
                    </p>
                  </Alert>
                ) : (
                  <>
                    <div className="flex flex-col items-center rounded-xl bg-secondary/50 p-5">
                      <div className="flex h-52 w-52 items-center justify-center rounded-xl border border-border bg-white p-3 shadow-tile">
                        <img
                          src={vietQrUrl}
                          alt={`VietQR thanh toán cho ${selectedPlayer?.name}`}
                          width={192}
                          height={192}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <p className="mt-4 font-mono text-2xl font-extrabold whitespace-nowrap text-primary tabular-nums">
                        {formatVnd(amountToPay)}
                      </p>
                      <p className="mt-1 font-mono text-xs font-semibold text-foreground">
                        {HOST_BANK.shortName} • {HOST_BANK.accountNo}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {HOST_BANK.accountName}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Button
                        variant="secondary"
                        onClick={() => copyText(HOST_BANK.accountNo, 'account')}
                        className="w-full justify-between px-3.5 font-normal"
                      >
                        <span className="truncate text-muted-foreground">
                          STK:{' '}
                          <strong className="font-mono text-foreground">
                            {HOST_BANK.accountNo}
                          </strong>
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-primary">
                          {copiedField === 'account' ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {copiedField === 'account' ? 'Đã chép' : 'Chép STK'}
                        </span>
                      </Button>

                      <Button
                        variant="secondary"
                        onClick={() => copyText(transferSyntax, 'syntax')}
                        className="w-full justify-between px-3.5 font-normal"
                      >
                        <span className="truncate text-muted-foreground">
                          Nội dung:{' '}
                          <strong className="font-mono text-foreground">{transferSyntax}</strong>
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-primary">
                          {copiedField === 'syntax' ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {copiedField === 'syntax' ? 'Đã chép' : 'Chép'}
                        </span>
                      </Button>
                    </div>

                    {selectedPlayer?.status === 'CLAIMED' ? (
                      <Alert variant="info" className="text-center">
                        <AlertDescription className="font-semibold">
                          Đã báo chuyển khoản • Đang chờ chủ sân xác nhận
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <Button
                        size="lg"
                        onClick={() => selectedPlayer && handleClaimTransferred(selectedPlayer.id)}
                        className="w-full"
                      >
                        <Check className="stroke-[2.5]" aria-hidden="true" />
                        <span>Tôi đã chuyển khoản {formatVnd(amountToPay)}</span>
                      </Button>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </aside>
        </main>
      </div>
    </div>
  );
}
