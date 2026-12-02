'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  type ClubDetail,
  type ClubMemberDto,
  type ClubRole,
  matchesVietnameseSearch,
  normalizePhone,
} from '@smash-bill/shared';
import {
  Check,
  ChevronLeft,
  Copy,
  Pencil,
  Phone,
  Plus,
  QrCode,
  Search,
  Share2,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { QrCodeSvg } from '../../../../../components/qr-code-svg';
import {
  ApiClientError,
  addClubMember,
  deactivateClubMember,
  fetchClubById,
  fetchClubMembers,
  updateClubMember,
} from '../../../../../lib/api-client';
import { useClubPermissions } from '../../../../../lib/auth-context';

type RoleFilter = 'ALL' | ClubRole;
type StatusFilter = 'ACTIVE' | 'INACTIVE';

function getRoleBadge(role: ClubRole): {
  label: string;
  variant: NonNullable<BadgeProps['variant']>;
} {
  switch (role) {
    case 'HOST':
      return { label: 'Chủ sân', variant: 'soft' };
    case 'MEMBER':
      return { label: 'Cố định', variant: 'secondary' };
    case 'GUEST':
      return { label: 'Vãng lai', variant: 'warning' };
  }
}

export default function ClubMembersPage() {
  const params = useParams<{ clubId: string }>();
  const clubId = params?.clubId ?? '';

  const [club, setClub] = useState<ClubDetail | null>(null);
  const [members, setMembers] = useState<ClubMemberDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ACTIVE');

  // Add / Edit Member Dialog state
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<ClubMemberDto | null>(null);
  const [formDisplayName, setFormDisplayName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formRole, setFormRole] = useState<ClubRole>('MEMBER');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Desktop Quick-Add inline state
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickRole, setQuickRole] = useState<ClubRole>('MEMBER');
  const [quickError, setQuickError] = useState<string | null>(null);
  const [quickSuccess, setQuickSuccess] = useState<string | null>(null);
  const [quickSubmitting, setQuickSubmitting] = useState(false);

  // Mobile Invite QR sheet
  const [qrSheetOpen, setQrSheetOpen] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copiedMemberToken, setCopiedMemberToken] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [origin, setOrigin] = useState('https://smashbill.vn');

  const { canManageClub } = useClubPermissions(club?.myRole);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const loadClubAndMembers = useCallback(async () => {
    if (!clubId) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [clubDetail, roster] = await Promise.all([
        fetchClubById(clubId),
        fetchClubMembers(clubId),
      ]);
      setClub(clubDetail);
      setMembers(roster);
      setNotFound(false);
    } catch (err: unknown) {
      if (err instanceof ApiClientError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err instanceof Error ? err.message : 'Không thể tải danh sách thành viên.');
      }
    } finally {
      setLoading(false);
    }
  }, [clubId]);

  useEffect(() => {
    loadClubAndMembers();
  }, [loadClubAndMembers]);

  const activeHostCount = useMemo(
    () => members.filter((m) => m.isActive && m.role === 'HOST').length,
    [members],
  );

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim();
    const normalizedQueryPhone = normalizePhone(q);

    return members.filter((member) => {
      const matchesStatus = statusFilter === 'ACTIVE' ? member.isActive : !member.isActive;
      if (!matchesStatus) {
        return false;
      }
      if (roleFilter !== 'ALL' && member.role !== roleFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      if (matchesVietnameseSearch(member.displayName, q)) {
        return true;
      }
      if (member.phone) {
        if (member.phone.includes(q)) {
          return true;
        }
        if (normalizedQueryPhone && member.phone.includes(normalizedQueryPhone)) {
          return true;
        }
      }
      return false;
    });
  }, [members, searchQuery, roleFilter, statusFilter]);

  const counts = useMemo(() => {
    const activeList = members.filter((m) => m.isActive);
    const inactiveList = members.filter((m) => !m.isActive);
    return {
      activeTotal: activeList.length,
      inactiveTotal: inactiveList.length,
      hosts: activeList.filter((m) => m.role === 'HOST').length,
      regulars: activeList.filter((m) => m.role === 'MEMBER').length,
      guests: activeList.filter((m) => m.role === 'GUEST').length,
    };
  }, [members]);

  const inviteJoinUrl = club ? `${origin}/join/${club.inviteCode}` : '';

  async function handleCopyInviteLink() {
    if (!inviteJoinUrl) return;
    try {
      await navigator.clipboard.writeText(inviteJoinUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  }

  async function handleShareInviteLink() {
    if (!club || !inviteJoinUrl) return;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Tham gia ${club.name} trên SmashBill`,
          text: `Quét QR hoặc mở link để ghi danh vào ${club.name} (không cần tạo tài khoản):`,
          url: inviteJoinUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyInviteLink();
  }

  async function handleCopyMemberPersonalLink(member: ClubMemberDto) {
    const personalUrl = `${origin}/p/${member.publicToken}`;
    try {
      await navigator.clipboard.writeText(personalUrl);
      setCopiedMemberToken(member.id);
      setTimeout(() => setCopiedMemberToken(null), 1800);
    } catch {
      // Ignore clipboard error
    }
  }

  function openAddSheet() {
    setEditingMember(null);
    setFormDisplayName('');
    setFormPhone('');
    setFormRole('MEMBER');
    setFormError(null);
    setMemberModalOpen(true);
  }

  function openEditSheet(member: ClubMemberDto) {
    setEditingMember(member);
    setFormDisplayName(member.displayName);
    setFormPhone(member.phone ?? '');
    setFormRole(member.role);
    setFormError(null);
    setMemberModalOpen(true);
  }

  async function handleModalSubmit(event: FormEvent) {
    event.preventDefault();
    if (!clubId) return;

    const trimmedName = formDisplayName.trim();
    if (!trimmedName) {
      setFormError('Vui lòng nhập họ tên hoặc biệt danh trên sân.');
      return;
    }

    setFormSubmitting(true);
    setFormError(null);
    try {
      if (editingMember) {
        const updated = await updateClubMember(clubId, editingMember.id, {
          displayName: trimmedName,
          phone: formPhone.trim() ? formPhone.trim() : null,
          role: formRole,
        });
        setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      } else {
        const created = await addClubMember(clubId, {
          displayName: trimmedName,
          phone: formPhone.trim() || undefined,
          role: formRole,
        });
        setMembers((prev) => {
          const exists = prev.some((m) => m.id === created.id);
          return exists ? prev.map((m) => (m.id === created.id ? created : m)) : [...prev, created];
        });
      }
      setMemberModalOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Không thể lưu thông tin thành viên.');
    } finally {
      setFormSubmitting(false);
    }
  }

  async function handleDesktopQuickAdd(event: FormEvent) {
    event.preventDefault();
    if (!clubId) return;

    const trimmedName = quickName.trim();
    if (!trimmedName) {
      setQuickError('Vui lòng nhập tên thành viên.');
      return;
    }

    setQuickSubmitting(true);
    setQuickError(null);
    setQuickSuccess(null);
    try {
      const created = await addClubMember(clubId, {
        displayName: trimmedName,
        phone: quickPhone.trim() || undefined,
        role: quickRole,
      });
      setMembers((prev) => {
        const exists = prev.some((m) => m.id === created.id);
        return exists ? prev.map((m) => (m.id === created.id ? created : m)) : [...prev, created];
      });
      setQuickName('');
      setQuickPhone('');
      setQuickRole('MEMBER');
      setQuickSuccess(`Đã thêm ${created.displayName} vào danh sách CLB.`);
    } catch (err: unknown) {
      setQuickError(err instanceof Error ? err.message : 'Không thể thêm thành viên.');
    } finally {
      setQuickSubmitting(false);
    }
  }

  async function handleToggleActive(member: ClubMemberDto) {
    if (!clubId) return;
    setActionBusyId(member.id);
    setError(null);
    try {
      const updated = member.isActive
        ? await deactivateClubMember(clubId, member.id)
        : await updateClubMember(clubId, member.id, { isActive: true });
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Không thể cập nhật trạng thái thành viên.');
    } finally {
      setActionBusyId(null);
    }
  }

  if (loading) {
    return (
      <Skeleton
        aria-label="Đang tải danh sách thành viên"
        className="h-72 w-full rounded-block border border-border/80"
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
            CLB không tồn tại hoặc bạn không có quyền xem danh sách thành viên.
          </p>
          <Button asChild className="mt-6">
            <Link href="/clubs">Quay lại danh sách CLB</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Canvas Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground">
            <Link href={`/clubs/${club.id}`}>
              <ChevronLeft aria-hidden="true" />
              <span>{club.name}</span>
            </Link>
          </Button>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Thành viên &amp; Mã mời QR
            </h1>
            <Badge variant="soft" className="font-mono tabular-nums">
              {counts.activeTotal} hoạt động
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Người chơi quét QR tự ghi danh tại sân mà không cần tạo tài khoản.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={() => setQrSheetOpen(true)} className="lg:hidden">
            <QrCode className="text-primary" aria-hidden="true" />
            <span>Mã mời QR</span>
          </Button>

          {canManageClub && (
            <Button onClick={openAddSheet}>
              <Plus aria-hidden="true" />
              <span>Thêm thành viên</span>
            </Button>
          )}
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription className="font-medium">{error}</AlertDescription>
        </Alert>
      )}

      {/* Desktop 12-Col Master-Detail Workspace (8-col Roster + 4-col Sticky QR & Quick-Add) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Columns: Search, Filters & Roster List */}
        <div className="space-y-4 lg:col-span-8">
          {/* Clean Filter Bar */}
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên (có/không dấu) hoặc SĐT..."
                  aria-label="Tìm kiếm thành viên"
                  className="pl-10"
                />
              </div>

              <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                <TabsList>
                  <TabsTrigger value="ACTIVE">Hoạt động ({counts.activeTotal})</TabsTrigger>
                  <TabsTrigger value="INACTIVE">Đã ngưng ({counts.inactiveTotal})</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: `Tất cả (${counts.activeTotal})` },
                  { id: 'HOST', label: `Chủ sân (${counts.hosts})` },
                  { id: 'MEMBER', label: `Cố định (${counts.regulars})` },
                  { id: 'GUEST', label: `Vãng lai (${counts.guests})` },
                ] as const
              ).map((chip) => (
                <Button
                  key={chip.id}
                  variant={roleFilter === chip.id ? 'default' : 'secondary'}
                  size="pill"
                  aria-pressed={roleFilter === chip.id}
                  onClick={() => setRoleFilter(chip.id)}
                >
                  {chip.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Roster List */}
          {filteredMembers.length === 0 ? (
            <Card className="border-dashed text-center">
              <CardContent className="p-8">
                <p className="text-sm font-semibold text-foreground">
                  Không tìm thấy thành viên phù hợp
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Thử đổi từ khóa tìm kiếm hoặc chia sẻ mã QR để thành viên tự tham gia.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card
              aria-label="Danh sách thành viên"
              className="divide-y divide-border/70 overflow-hidden"
            >
              {filteredMembers.map((member) => {
                const badge = getRoleBadge(member.role);
                const isLastActiveHost =
                  member.isActive && member.role === 'HOST' && activeHostCount <= 1;
                const isCopied = copiedMemberToken === member.id;
                const isBusy = actionBusyId === member.id;

                return (
                  <div
                    key={member.id}
                    className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-secondary/40 sm:flex-row sm:items-center sm:px-5"
                  >
                    <div className="flex items-center gap-3.5">
                      <Avatar>
                        <AvatarFallback className="text-sm">
                          {member.displayName.trim().charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {member.displayName}
                          </span>
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                          {!member.isActive && <Badge variant="destructive">Đã ngưng</Badge>}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1 font-mono tabular-nums">
                            <Phone className="h-3 w-3" aria-hidden="true" />
                            {member.phone || 'Chưa có SĐT'}
                          </span>
                          <span className="font-mono text-[11px]">
                            /p/{member.publicToken.slice(0, 8)}…
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyMemberPersonalLink(member)}
                      >
                        {isCopied ? (
                          <Check className="text-success" aria-hidden="true" />
                        ) : (
                          <Copy aria-hidden="true" />
                        )}
                        <span>{isCopied ? 'Đã chép' : 'Link /p/'}</span>
                      </Button>

                      {canManageClub && (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => openEditSheet(member)}>
                            <Pencil aria-hidden="true" />
                            <span>Sửa</span>
                          </Button>

                          <Button
                            variant={
                              isLastActiveHost
                                ? 'secondary'
                                : member.isActive
                                  ? 'destructive'
                                  : 'soft'
                            }
                            size="sm"
                            disabled={isBusy || isLastActiveHost}
                            title={
                              isLastActiveHost
                                ? 'Không thể vô hiệu hóa Chủ sân (HOST) cuối cùng của CLB'
                                : undefined
                            }
                            onClick={() => handleToggleActive(member)}
                          >
                            {isBusy ? 'Đang xử lý...' : member.isActive ? 'Ngưng HĐ' : 'Kích hoạt'}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </Card>
          )}
        </div>

        {/* Right 4 Columns (Desktop Sticky): Invite QR Card + Quick-Add Member Panel */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Mã QR Tự Tham Gia</CardTitle>
                  <Badge variant="soft" className="font-mono font-bold">
                    {club.inviteCode}
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  Thành viên quét QR để tự ghi danh trong 5 giây.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex flex-col items-center rounded-xl bg-secondary/50 p-4">
                  <QrCodeSvg
                    value={inviteJoinUrl}
                    size={176}
                    label={`Mã QR tham gia ${club.name}`}
                  />
                  <p className="mt-3 break-all text-center font-mono text-[11px] text-muted-foreground">
                    {inviteJoinUrl}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopyInviteLink}>
                    <Copy aria-hidden="true" />
                    <span>{copiedInvite ? 'Đã chép!' : 'Chép link'}</span>
                  </Button>
                  <Button size="sm" onClick={handleShareInviteLink}>
                    <Share2 aria-hidden="true" />
                    <span>Chia sẻ</span>
                  </Button>
                </div>

                <div className="text-center">
                  <Button asChild variant="link" size="sm">
                    <Link href={`/join/${club.inviteCode}`} target="_blank">
                      Mở trang /join/{club.inviteCode} ↗
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {canManageClub && (
              <Card className="hidden lg:block">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Thêm nhanh tại sân</CardTitle>
                  <CardDescription className="text-xs">
                    Trùng SĐT tự động nhận diện thành viên cũ.
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <form onSubmit={handleDesktopQuickAdd} className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="quick-member-name">Họ tên / Biệt danh *</Label>
                      <Input
                        id="quick-member-name"
                        type="text"
                        required
                        value={quickName}
                        onChange={(e) => setQuickName(e.target.value)}
                        placeholder="VD: Hoàng Bảo Long"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="quick-member-phone">Số điện thoại (tuỳ chọn)</Label>
                      <Input
                        id="quick-member-phone"
                        type="tel"
                        value={quickPhone}
                        onChange={(e) => setQuickPhone(e.target.value)}
                        placeholder="VD: 0912 345 678"
                        className="font-mono tabular-nums"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="quick-member-role">Phân loại</Label>
                      <Select value={quickRole} onValueChange={(v) => setQuickRole(v as ClubRole)}>
                        <SelectTrigger id="quick-member-role">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MEMBER">Thành viên cố định (MEMBER)</SelectItem>
                          <SelectItem value="GUEST">Khách vãng lai (GUEST)</SelectItem>
                          <SelectItem value="HOST">Đồng chủ sân (HOST)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {quickError && (
                      <Alert variant="destructive">
                        <AlertDescription className="font-medium">{quickError}</AlertDescription>
                      </Alert>
                    )}
                    {quickSuccess && (
                      <Alert variant="success">
                        <AlertDescription className="font-medium">{quickSuccess}</AlertDescription>
                      </Alert>
                    )}

                    <Button type="submit" disabled={quickSubmitting} className="w-full">
                      <Plus aria-hidden="true" />
                      <span>{quickSubmitting ? 'Đang thêm...' : 'Thêm vào CLB'}</span>
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </aside>
      </div>

      {/* Add / Edit Member Dialog */}
      <Dialog open={memberModalOpen} onOpenChange={setMemberModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingMember ? 'Chỉnh sửa thành viên' : 'Thêm thành viên mới'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleModalSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="sheet-member-name">Họ tên / Biệt danh trên sân *</Label>
              <Input
                id="sheet-member-name"
                type="text"
                required
                value={formDisplayName}
                onChange={(e) => setFormDisplayName(e.target.value)}
                placeholder="VD: Nguyễn Minh Quân"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sheet-member-phone">Số điện thoại / Zalo (tuỳ chọn)</Label>
              <Input
                id="sheet-member-phone"
                type="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="VD: 0912 345 678"
                className="font-mono tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sheet-member-role">Vai trò trong CLB</Label>
              <Select value={formRole} onValueChange={(v) => setFormRole(v as ClubRole)}>
                <SelectTrigger id="sheet-member-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MEMBER">Thành viên cố định (MEMBER)</SelectItem>
                  <SelectItem value="GUEST">Khách vãng lai (GUEST)</SelectItem>
                  <SelectItem value="HOST">Chủ sân / Quản trị (HOST)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formError && (
              <Alert variant="destructive">
                <AlertDescription className="font-medium">{formError}</AlertDescription>
              </Alert>
            )}

            <DialogFooter>
              <Button variant="secondary" onClick={() => setMemberModalOpen(false)}>
                Huỷ
              </Button>
              <Button type="submit" disabled={formSubmitting}>
                {formSubmitting ? 'Đang lưu...' : editingMember ? 'Lưu thay đổi' : 'Thêm ngay'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Mobile Invite QR Bottom Sheet */}
      <Sheet open={qrSheetOpen} onOpenChange={setQrSheetOpen}>
        <SheetContent side="bottom" className="lg:hidden">
          <SheetHeader>
            <SheetTitle>Quét QR Tham Gia {club.name}</SheetTitle>
            <SheetDescription>
              Mã mời: <span className="font-mono font-bold text-primary">{club.inviteCode}</span>
            </SheetDescription>
          </SheetHeader>

          <div className="mt-5 flex flex-col items-center rounded-xl bg-secondary/50 p-5">
            <QrCodeSvg value={inviteJoinUrl} size={220} label={`Mã QR tham gia ${club.name}`} />
            <p className="mt-3 break-all text-center font-mono text-xs text-muted-foreground">
              {inviteJoinUrl}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={handleCopyInviteLink}>
              <Copy aria-hidden="true" />
              <span>{copiedInvite ? 'Đã chép!' : 'Sao chép link'}</span>
            </Button>
            <Button onClick={handleShareInviteLink}>
              <Share2 aria-hidden="true" />
              <span>Chia sẻ Zalo</span>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
