import { createFileRoute, Outlet, useLocation } from '@tanstack/react-router'
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { AppSidebar } from '@/components/app-sidebar'

export const Route = createFileRoute('/_app')({
  component: AppShell,
})

function getPageTitle(pathname: string): string {
  if (pathname.includes('/referrals/new')) return 'New Referral'
  if (/\/referrals\/\d+/.test(pathname)) return 'Referral Details'
  if (pathname.startsWith('/referrals')) return 'Referrals'
  return 'LastMile Health'
}

function AppShell() {
  const pathname = useLocation({ select: (l) => l.pathname })

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4 lg:px-6 sticky top-0 z-10 bg-background">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <span className="text-sm font-medium text-foreground">
            {getPageTitle(pathname)}
          </span>
        </header>
        <div className="flex flex-1 flex-col min-w-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
