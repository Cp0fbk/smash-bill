'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { type ClubRole, type ClubSummary, formatVnd } from '@smash-bill/shared';
import {
  ArrowRight,
  Calendar,
  MapPin,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchMyClubs } from '../../lib/api-client';
import { useCurrentUser } from '../../lib/auth-context';

function getRoleBadge(role: ClubRole): {
  label: string;
  variant: NonNullable<BadgeProps['variant']>;
} {
  switch (role) {
    case 'HOST':
      return { label: 'Chủ sân', variant: 'soft' };
    case 'MEMBER':
      return { label: 'Thành viên', variant: 'success' };
    case 'GUEST':
      return { label: 'Khách', variant: 'warning' };
  }
}

export default function HomePage() {
  const { user, loading: authLoading } = useCurrentUser();
  const [clubs, setClubs] = useState<ClubSummary[]>([]);
  const [loadingClubs, setLoadingClubs] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!user) {
      setClubs([]);
      setError(null);
      setLoadingClubs(false);
      return;
    }

    let active = true;
    setLoadingClubs(true);
    fetchMyClubs()
      .then((items) => {
        if (active) {
          setClubs(items);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Không thể tải dữ liệu CLB. Vui lòng thử lại.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoadingClubs(false);
        }
      });

    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const hostedCount = clubs.filter((c) => c.myRole === 'HOST').length;
  const totalMembersManaged = clubs.reduce((sum, c) => sum + c.memberCount, 0);

  return (
    <div className="space-y-8">
      {/* Clean Editorial Canvas Header (No Outer Card Box) */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">Tổng quan</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {user ? `Xin chào, ${user.name}` : 'Chào mừng đến với SmashBill'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quản lý câu lạc bộ cầu lông, điểm danh QR và chia tiền sân VietQR.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline">
            <Link href="/matches">
              <Calendar aria-hidden="true" />
              <span>Kèo giao lưu</span>
            </Link>
          </Button>
          <Button asChild>
            <Link href="/clubs/new">
              <Plus aria-hidden="true" />
              <span>Tạo CLB mới</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Compact Bento Stat Strip */}
      {user && !authLoading && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <Card>
            <CardContent className="flex items-center gap-3 p-4 sm:p-5">
              <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary sm:flex">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs text-muted-foreground">CLB của bạn</p>
                <p className="mt-0.5 font-mono text-lg font-bold whitespace-nowrap text-foreground tabular-nums sm:text-xl">
                  {clubs.length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4 sm:p-5">
              <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-qr-soft text-on-accent-qr sm:flex">
                <QrCode className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs text-muted-foreground">Làm Chủ sân</p>
                <p className="mt-0.5 font-mono text-lg font-bold whitespace-nowrap text-foreground tabular-nums sm:text-xl">
                  {hostedCount}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4 sm:p-5">
              <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success sm:flex">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs text-muted-foreground">Tổng thành viên</p>
                <p className="mt-0.5 font-mono text-lg font-bold whitespace-nowrap text-foreground tabular-nums sm:text-xl">
                  {totalMembersManaged}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription className="font-medium">{error}</AlertDescription>
        </Alert>
      )}

      {/* Real Clubs Section */}
      {authLoading || loadingClubs ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-44 rounded-block border border-border/80" />
          <Skeleton className="h-44 rounded-block border border-border/80" />
        </div>
      ) : !user ? (
        <Card className="border-dashed text-center">
          <CardContent className="p-8 sm:p-10">
            <h2 className="text-base font-semibold text-foreground">Bạn đang xem ở chế độ Khách</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Đăng nhập bằng Google để tạo CLB cố định, quản lý danh sách thành viên và cấu hình
              VietQR.
            </p>
            <Button asChild className="mt-5">
              <a href="/login?reauth=1">Đăng nhập Google</a>
            </Button>
          </CardContent>
        </Card>
      ) : clubs.length === 0 ? (
        <Card className="border-dashed text-center">
          <CardContent className="p-8 sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-foreground">
              Bạn chưa tham gia câu lạc bộ nào
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Khởi tạo CLB đầu tiên trong 30 giây để chia sẻ mã QR tự ghi danh và nhận tiền sân qua
              VietQR.
            </p>
            <Button asChild className="mt-5">
              <Link href="/clubs/new">
                <Plus aria-hidden="true" />
                <span>Tạo CLB đầu tiên</span>
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <section aria-label="Câu lạc bộ của bạn" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Câu lạc bộ của bạn
            </h2>
            <Button asChild variant="link" size="sm" className="px-0">
              <Link href="/clubs">
                <span>Xem tất cả</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {clubs.map((club) => {
              const badge = getRoleBadge(club.myRole);
              return (
                <Card key={club.id} className="transition-colors hover:border-border-strong/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {club.memberCount} thành viên
                      </span>
                    </div>
                    <CardTitle className="mt-2.5 text-lg">{club.name}</CardTitle>
                    <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {club.location || 'Chưa cập nhật địa điểm sân'}
                      </span>
                    </p>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex items-baseline justify-between border-t border-border/70 pt-3">
                      <span className="text-xs text-muted-foreground">Giá sân mặc định</span>
                      <span className="font-mono text-base font-bold whitespace-nowrap text-primary tabular-nums">
                        {formatVnd(club.defaultCourtFee)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button asChild variant="secondary" size="sm" className="flex-1">
                        <Link href={`/clubs/${club.id}`}>Chi tiết</Link>
                      </Button>
                      <Button asChild variant="soft" size="sm" className="flex-1">
                        <Link href={`/clubs/${club.id}/members`}>Thành viên &amp; QR</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Clean Quick Exploration Row */}
      <section aria-label="Khám phá tính năng" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/clubs"
          className="group flex items-start gap-3.5 rounded-block border border-border/80 bg-card p-5 shadow-block transition-colors hover:border-border-strong/50"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground group-hover:text-primary">
              CLB &amp; Thành viên QR
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Quản lý hội viên và mã QR tự ghi danh tại sân.
            </p>
          </div>
        </Link>

        <Link
          href="/matches"
          className="group flex items-start gap-3.5 rounded-block border border-border/80 bg-card p-5 shadow-block transition-colors hover:border-border-strong/50"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-qr-soft text-on-accent-qr">
            <Calendar className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground group-hover:text-primary">
              Kèo giao lưu
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Tìm buổi đánh vãng lai theo trình độ và khu vực.
            </p>
          </div>
        </Link>

        <Link
          href="/market"
          className="group flex items-start gap-3.5 rounded-block border border-border/80 bg-card p-5 shadow-block transition-colors hover:border-border-strong/50"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground group-hover:text-primary">
              Chợ vợt &amp; Phụ kiện
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Mua bán vợt, giày cầu lông uy tín qua SSO.
            </p>
          </div>
        </Link>
      </section>
    </div>
  );
}
