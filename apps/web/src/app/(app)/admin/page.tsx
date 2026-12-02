'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Shield } from 'lucide-react';
import { ForbiddenState } from '../../../components/forbidden-state';
import { useClubPermissions, useCurrentUser } from '../../../lib/auth-context';

export default function PlatformAdminPage() {
  const { loading } = useCurrentUser();
  const { isPlatformAdmin } = useClubPermissions();

  if (loading) {
    return (
      <Skeleton
        aria-label="Đang kiểm tra quyền quản trị"
        className="h-56 w-full rounded-block border border-border/80"
      />
    );
  }

  if (!isPlatformAdmin) {
    return (
      <ForbiddenState
        title="403 • Khu vực Quản trị viên hệ thống"
        description="Chỉ Quản trị viên hệ thống (UserRole.ADMIN) mới có quyền truy cập trang điều hành này."
        backHref="/clubs"
        backLabel="Quay lại CLB của tôi"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="soft" className="font-mono">
          Platform ADMIN
        </Badge>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Quản trị hệ thống SmashBill
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Kiểm duyệt báo cáo bùng kèo (S14) và điều phối kèo giao lưu từ Social Crawler (S15).
        </p>
      </div>

      <Card>
        <CardContent className="flex items-center gap-4 p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Console điều hành sẵn sàng</p>
            <p className="text-xs text-muted-foreground">
              Các công cụ moderation và crawler ingestion sẽ hiển thị tại đây khi mở khoá S14/S15.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
