'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { type ClubRole, type ClubSummary, formatVnd } from '@smash-bill/shared';
import { Banknote, CheckCircle2, MapPin, Plus, Shield, UserPlus, Users } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchMyClubs } from '../../../lib/api-client';
import { useClubPermissions, useCurrentUser } from '../../../lib/auth-context';

function getRoleBadge(role: ClubRole): {
  label: string;
  variant: NonNullable<BadgeProps['variant']>;
} {
  switch (role) {
    case 'HOST':
      return { label: 'Chủ CLB', variant: 'soft' };
    case 'MEMBER':
      return { label: 'Thành viên', variant: 'success' };
    case 'GUEST':
      return { label: 'Khách', variant: 'warning' };
  }
}

export default function ClubsPage() {
  const { user, loading: authLoading } = useCurrentUser();
  const { isPlatformAdmin } = useClubPermissions();
  const [clubs, setClubs] = useState<ClubSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!user) {
      setClubs([]);
      setError(null);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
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
            err instanceof Error
              ? err.message
              : 'Không thể tải danh sách CLB. Vui lòng thử lại sau.',
          );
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
  }, [authLoading, user]);

  return (
    <div className="space-y-8">
      {/* Canvas Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Câu lạc bộ cố định
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            CLB của tôi ({clubs.length})
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quản lý danh sách thành viên, mã QR tự ghi danh và tài khoản VietQR.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isPlatformAdmin && (
            <Button asChild variant="outline">
              <Link href="/admin">
                <Shield aria-hidden="true" />
                <span>Quản trị hệ thống</span>
              </Link>
            </Button>
          )}

          <Button asChild>
            <Link href="/clubs/new">
              <Plus aria-hidden="true" />
              <span>Tạo CLB mới</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="font-medium">{error}</AlertDescription>
        </Alert>
      )}

      {/* Loading / Guest / Empty / Grid */}
      {loading || authLoading ? (
        <div
          aria-label="Đang tải danh sách CLB"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {[1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-56 rounded-block border border-border/80" />
          ))}
        </div>
      ) : !user ? (
        <Card className="border-dashed text-center">
          <CardContent className="p-8 sm:p-10">
            <h2 className="text-lg font-semibold text-foreground">
              Bạn đang truy cập với tư cách Khách
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
              Đăng nhập bằng Google để tạo CLB cố định hoặc quản lý danh sách thành viên của bạn.
            </p>
            <Button asChild size="lg" className="mt-6">
              <a href="/login?reauth=1&next=/clubs">Đăng nhập Google ngay</a>
            </Button>
          </CardContent>
        </Card>
      ) : clubs.length === 0 ? (
        <Card className="border-dashed text-center">
          <CardContent className="p-8 sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <UserPlus className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Bạn chưa tham gia hoặc tạo CLB nào
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
              Khởi tạo CLB cầu lông của bạn trong 30 giây. Thành viên không cần tài khoản vẫn được
              điểm danh và thanh toán VietQR.
            </p>
            <Button asChild size="lg" className="mt-6">
              <Link href="/clubs/new">
                <Plus aria-hidden="true" />
                <span>Tạo CLB đầu tiên</span>
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <section
          aria-label="Danh sách CLB"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {clubs.map((club) => {
            const badge = getRoleBadge(club.myRole);
            const canManageClub = club.myRole === 'HOST';

            return (
              <Card
                key={club.id}
                className="flex flex-col justify-between transition-colors hover:border-border-strong/50"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      #{club.inviteCode}
                    </span>
                  </div>

                  <CardTitle className="mt-3 text-lg">{club.name}</CardTitle>
                  <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {club.location || club.description || 'Chưa cập nhật địa điểm sân'}
                    </span>
                  </p>
                </CardHeader>

                <CardContent className="space-y-3 pb-4">
                  <div className="grid grid-cols-2 gap-3 border-t border-border/70 pt-3">
                    <div>
                      <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Giá sân</span>
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold whitespace-nowrap text-primary tabular-nums">
                        {formatVnd(club.defaultCourtFee)}
                      </p>
                    </div>
                    <div>
                      <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Thành viên</span>
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold whitespace-nowrap text-foreground tabular-nums">
                        {club.memberCount} người
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-tile bg-secondary/70 px-3 py-2 text-xs">
                    <span className="text-muted-foreground">VietQR</span>
                    {club.bankBin && club.bankAccountNo ? (
                      <span className="flex items-center gap-1 font-mono font-semibold whitespace-nowrap text-success tabular-nums">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {club.bankShortName || club.bankBin} • {club.bankAccountNo}
                      </span>
                    ) : (
                      <span className="font-medium text-warning">Chưa cấu hình</span>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="gap-2">
                  <Button asChild variant="secondary" size="sm" className="flex-1">
                    <Link href={`/clubs/${club.id}`}>Chi tiết</Link>
                  </Button>
                  <Button asChild variant="soft" size="sm" className="flex-1">
                    <Link href={`/clubs/${club.id}/members`}>Thành viên</Link>
                  </Button>
                  {canManageClub && (
                    <Button asChild size="sm" className="flex-1">
                      <Link href={`/clubs/${club.id}/settings`}>VietQR</Link>
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </section>
      )}

      {/* Clean Profile & Trust Summary */}
      {user && (
        <Card aria-labelledby="profile-summary-heading">
          <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 id="profile-summary-heading" className="text-base font-semibold text-foreground">
                Hồ sơ người chơi • {user.name}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {user.email || `${user.provider} SSO`} •{' '}
                <span className="font-mono font-semibold text-primary">{user.role}</span>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-tile bg-secondary/70 px-4 py-2">
                <p className="text-[11px] text-muted-foreground">Trình độ</p>
                <p className="mt-0.5 font-mono text-xs font-bold text-foreground">
                  {user.skillLevel || 'TB'}
                </p>
              </div>
              <div className="rounded-tile bg-success-soft px-4 py-2">
                <p className="text-[11px] text-on-success-soft">Số trận</p>
                <p className="mt-0.5 font-mono text-xs font-bold text-success tabular-nums">
                  {user.totalMatches}
                </p>
              </div>
              <div className="rounded-tile bg-secondary/70 px-4 py-2">
                <p className="text-[11px] text-muted-foreground">Uy tín</p>
                <p className="mt-0.5 font-mono text-xs font-bold whitespace-nowrap text-foreground tabular-nums">
                  +{user.thumbsUp} / -{user.flakeCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
