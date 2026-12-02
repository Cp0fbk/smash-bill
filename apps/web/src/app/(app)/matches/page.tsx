'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatVnd } from '@smash-bill/shared';
import { Clock, MapPin, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

type MatchFilter = 'ALL' | 'GIAO_LUU' | 'CLUB_WEEKLY';

interface SampleMatchCard {
  id: string;
  title: string;
  kind: 'GIAO_LUU' | 'CLUB_WEEKLY';
  kindLabel: string;
  clubName?: string;
  scheduleLabel: string;
  location: string;
  skillRange: string;
  openGuestSlots: number;
  estimatedShareVnd: number;
}

const SAMPLE_MATCHES: SampleMatchCard[] = [
  {
    id: 'm1',
    title: 'Kèo giao lưu tối Thứ 5 • Tuyển 4 vãng lai',
    kind: 'GIAO_LUU',
    kindLabel: 'Giao lưu',
    clubName: 'Host: Minh Quân',
    scheduleLabel: 'Thứ 5, 19:30 – 21:30',
    location: 'Sân Cầu Lông Sao Mai, Phú Nhuận, TP.HCM',
    skillRange: 'TB – TB+',
    openGuestSlots: 4,
    estimatedShareVnd: 70_000,
  },
  {
    id: 'm2',
    title: 'Sinh hoạt cố định Chủ Nhật • CLB Sao Mai',
    kind: 'CLUB_WEEKLY',
    kindLabel: 'Lịch CLB',
    clubName: 'CLB Sao Mai',
    scheduleLabel: 'Chủ Nhật, 09:00 – 11:30',
    location: 'Sân Cầu Lông Sao Mai, Phú Nhuận, TP.HCM',
    skillRange: 'TB+ – Khá',
    openGuestSlots: 2,
    estimatedShareVnd: 67_000,
  },
  {
    id: 'm3',
    title: 'Giao lưu sáng Thứ 7 • Sân Chu Văn An',
    kind: 'GIAO_LUU',
    kindLabel: 'Giao lưu',
    clubName: 'Host: Hoàng Nam',
    scheduleLabel: 'Thứ 7, 08:30 – 10:30',
    location: 'Sân Cầu Lông Chu Văn An, Bình Thạnh, TP.HCM',
    skillRange: 'TB- – TB',
    openGuestSlots: 3,
    estimatedShareVnd: 65_000,
  },
];

export default function MatchesPage() {
  const [filter, setFilter] = useState<MatchFilter>('ALL');

  const visibleMatches = SAMPLE_MATCHES.filter((item) => {
    if (filter === 'ALL') {
      return true;
    }
    return item.kind === filter;
  });

  return (
    <div className="space-y-6">
      {/* Canvas Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Khám phá kèo sân
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Kèo giao lưu &amp; Lịch CLB
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tìm buổi đánh vãng lai phù hợp trình độ và khu vực gần bạn.
          </p>
        </div>

        <Button asChild variant="outline">
          <Link href="/clubs">CLB cố định của tôi</Link>
        </Button>
      </div>

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as MatchFilter)}>
        <TabsList>
          <TabsTrigger value="ALL">Tất cả</TabsTrigger>
          <TabsTrigger value="GIAO_LUU">Kèo giao lưu (1 buổi)</TabsTrigger>
          <TabsTrigger value="CLUB_WEEKLY">Lịch CLB hàng tuần</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Playtomic-Style Match Cards */}
      <section
        aria-label="Danh sách kèo giao lưu và buổi đánh"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {visibleMatches.map((match) => (
          <Card
            key={match.id}
            className="flex flex-col justify-between transition-colors hover:border-border-strong/50"
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant={match.kind === 'GIAO_LUU' ? 'info' : 'soft'}>
                  {match.kindLabel}
                </Badge>
                <Badge variant="outline" className="font-mono">
                  {match.skillRange}
                </Badge>
              </div>

              <CardTitle className="mt-3 text-base">{match.title}</CardTitle>
              <p className="text-xs font-medium text-muted-foreground">{match.clubName}</p>
            </CardHeader>

            <CardContent className="space-y-2.5 pb-4 text-xs text-muted-foreground">
              <p className="flex items-center gap-2 text-foreground">
                <Clock className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span className="font-medium">{match.scheduleLabel}</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{match.location}</span>
              </p>

              <div className="flex items-center justify-between border-t border-border/70 pt-3">
                <span className="flex items-center gap-1.5 font-medium text-success">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Còn {match.openGuestSlots} slot
                </span>
                <span className="font-mono text-sm font-bold whitespace-nowrap text-foreground tabular-nums">
                  ~{formatVnd(match.estimatedShareVnd)}/người
                </span>
              </div>
            </CardContent>

            <CardFooter className="gap-2">
              <Button asChild variant="secondary" size="sm" className="flex-1">
                <Link href={`/pay/${match.id}`}>Xem Bill QR</Link>
              </Button>
              <Button asChild size="sm" className="flex-1">
                <Link href="/">Chi tiết</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </section>
    </div>
  );
}
