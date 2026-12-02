'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { type ClubDetail, formatVnd, toTransferSyntax } from '@smash-bill/shared';
import { Banknote, Check, ChevronLeft, Copy, MapPin, Settings, Users } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ApiClientError, fetchClubById } from '../../../../lib/api-client';
import { useClubPermissions } from '../../../../lib/auth-context';

export default function ClubDetailPage() {
  const params = useParams<{ clubId: string }>();
  const clubId = params?.clubId ?? '';

  const [club, setClub] = useState<ClubDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const { canManageClub } = useClubPermissions(club?.myRole);

  useEffect(() => {
    if (!clubId) {
      return;
    }
    let active = true;

    fetchClubById(clubId)
      .then((detail) => {
        if (active) {
          setClub(detail);
          setNotFound(false);
        }
      })
      .catch((err: unknown) => {
        if (!active) {
          return;
        }
        if (err instanceof ApiClientError && err.status === 404) {
          setNotFound(true);
        } else {
          setError(err instanceof Error ? err.message : 'Không thể tải thông tin CLB.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [clubId]);

  async function copyInviteCode() {
    if (!club) {
      return;
    }
    try {
      await navigator.clipboard.writeText(club.inviteCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      // Ignore clipboard error
    }
  }

  if (loading) {
    return (
      <Skeleton
        aria-label="Đang tải thông tin CLB"
        className="h-64 w-full rounded-block border border-border/80"
      />
    );
  }

  if (notFound || !club) {
    return (
      <Card role="alert" className="mx-auto my-8 max-w-lg text-center">
        <CardContent className="p-6 sm:p-8">
          <h1 className="text-lg font-bold text-card-foreground">
            404 • Không tìm thấy câu lạc bộ
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error || 'CLB không tồn tại hoặc bạn chưa phải là thành viên của CLB này.'}
          </p>
          <Button asChild className="mt-6">
            <Link href="/clubs">Quay lại danh sách CLB</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const sampleSyntax = toTransferSyntax(`SB ${club.slug.replace(/-/g, '')} QUY CLB`);
  const sampleAmount = club.defaultCourtFee > 0 ? club.defaultCourtFee : 240_000;
  const qrPreviewUrl =
    club.bankBin && club.bankAccountNo
      ? `https://img.vietqr.io/image/${club.bankBin}-${club.bankAccountNo}-compact2.png?amount=${sampleAmount}&addInfo=${encodeURIComponent(sampleSyntax)}&accountName=${encodeURIComponent(club.bankAccountName || '')}`
      : null;

  return (
    <div className="space-y-6">
      {/* Canvas Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground">
            <Link href="/clubs">
              <ChevronLeft aria-hidden="true" />
              <span>Danh sách CLB</span>
            </Link>
          </Button>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {club.name}
            </h1>
            <Badge variant="soft">{club.myRole}</Badge>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{club.location || 'Chưa cập nhật địa điểm sân'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline">
            <Link href={`/clubs/${club.id}/members`}>
              <Users className="text-primary" aria-hidden="true" />
              <span>Thành viên &amp; QR ({club.memberCount})</span>
            </Link>
          </Button>

          {canManageClub && (
            <Button asChild>
              <Link href={`/clubs/${club.id}/settings`}>
                <Settings aria-hidden="true" />
                <span>Cài đặt &amp; VietQR</span>
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Metrics & Info */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Card>
              <CardContent className="p-4 sm:p-5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Giá sân</span>
                </p>
                <p className="mt-1.5 font-mono text-lg font-bold whitespace-nowrap text-primary tabular-nums">
                  {formatVnd(club.defaultCourtFee)}
                </p>
              </CardContent>
            </Card>

            <Link
              href={`/clubs/${club.id}/members`}
              className="group rounded-block border border-border/80 bg-card p-4 shadow-block transition-colors hover:border-border-strong/50 sm:p-5"
            >
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground group-hover:text-primary">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thành viên</span>
              </p>
              <p className="mt-1.5 font-mono text-lg font-bold whitespace-nowrap text-foreground tabular-nums group-hover:text-primary">
                {club.memberCount} người →
              </p>
            </Link>

            <Card className="col-span-2 sm:col-span-1">
              <CardContent className="p-4 sm:p-5">
                <p className="text-xs text-muted-foreground">Mã mời CLB</p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-lg font-bold text-primary">
                    {club.inviteCode}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={copyInviteCode}
                    aria-label="Sao chép mã mời"
                  >
                    {copiedCode ? (
                      <Check className="h-4 w-4 text-success" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {club.description && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Giới thiệu &amp; Lịch sân</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{club.description}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: VietQR Card */}
        <div className="lg:col-span-5">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle>Tài khoản VietQR</CardTitle>
              <Badge variant="info" className="font-mono">
                NAPAS 24/7
              </Badge>
            </CardHeader>

            <CardContent>
              {qrPreviewUrl ? (
                <div className="flex flex-col items-center rounded-xl bg-secondary/50 p-5">
                  <div className="flex h-48 w-48 items-center justify-center rounded-xl border border-border bg-white p-3 shadow-tile">
                    <img
                      src={qrPreviewUrl}
                      alt={`VietQR ${club.name}`}
                      width={180}
                      height={180}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <p className="mt-3 font-mono text-sm font-bold text-foreground">
                    {club.bankShortName || club.bankBin} • {club.bankAccountNo}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {club.bankAccountName}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border p-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    CLB chưa cấu hình tài khoản ngân hàng VietQR.
                  </p>
                  {canManageClub && (
                    <Button asChild className="mt-4">
                      <Link href={`/clubs/${club.id}/settings`}>Cấu hình ngân hàng ngay</Link>
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
