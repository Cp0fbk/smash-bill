'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCurrentUser } from '../lib/auth-context';

export function UserSessionBar() {
  const router = useRouter();
  const { user, loading, logout } = useCurrentUser();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) {
      return;
    }
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      router.push('/login');
      router.refresh();
    }
  }

  if (loading) {
    return <Skeleton aria-label="Đang tải tài khoản" className="h-9 w-28 rounded-pill" />;
  }

  if (!user) {
    return (
      <Button asChild size="sm">
        <a href="/login?reauth=1">Đăng nhập</a>
      </Button>
    );
  }

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="flex items-center gap-2">
      <div className="flex min-h-[38px] items-center gap-2 rounded-pill border border-border/80 bg-card pr-3 pl-1.5 shadow-tile">
        <Avatar className="h-6.5 w-6.5">
          {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.name} /> : null}
          <AvatarFallback className="text-[11px]">{initials || 'SB'}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-[140px] truncate text-xs font-semibold text-foreground sm:inline">
          {user.name}
        </span>
        {user.role === 'ADMIN' && (
          <Badge variant="soft" className="px-1.5 py-0 font-mono text-[10px]">
            ADMIN
          </Badge>
        )}
      </div>

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={handleLogout}
        disabled={loggingOut}
        aria-label="Đăng xuất"
        title="Đăng xuất"
        className="text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
