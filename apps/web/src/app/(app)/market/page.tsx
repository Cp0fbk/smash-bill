'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function MarketPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Cộng đồng cầu lông
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Chợ vợt &amp; Phụ kiện
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Trao đổi vợt, giày và phụ kiện cầu lông gắn với hồ sơ uy tín SSO.
        </p>
      </div>

      <Card className="border-dashed text-center">
        <CardContent className="p-8 sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="mt-4">
            <Badge variant="soft">Sắp ra mắt (S13)</Badge>
          </div>
          <h2 className="mt-2 text-lg font-semibold text-foreground">
            Rao vặt thiết bị cầu lông chống scam
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Mỗi người bán đều gắn với điểm uy tín và lịch sử tham gia sân từ Google/Zalo SSO.
          </p>
          <Button asChild className="mt-6">
            <Link href="/clubs">Xem CLB &amp; Hồ sơ uy tín</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
