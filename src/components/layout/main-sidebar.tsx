"use client"

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  LayoutDashboard,
  KeyRound,
  Users,
  FileText,
  LineChart,
  Settings,
  Search,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "../ui/button"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/keyword-research", label: "Keyword Research", icon: KeyRound },
  { href: "/competitor-analysis", label: "Competitor Analysis", icon: Users },
  { href: "/on-page-audit", label: "On-Page Audit", icon: FileText },
  { href: "/rank-tracker", label: "Rank Tracker", icon: LineChart },
]

export function MainSidebar() {
  const pathname = usePathname()
  const { state } = useSidebar()

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-sidebar-border"
    >
      <SidebarHeader className="h-16 flex items-center justify-center">
        <Link href="/" className="flex items-center gap-2">
            <Search className="h-7 w-7 text-primary" />
            <span className="font-bold text-lg group-data-[collapsible=icon]:hidden duration-300">
            SEO Navigator
            </span>
        </Link>
      </SidebarHeader>

      <SidebarMenu className="flex-1 p-2">
        {navItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname === item.href}
              tooltip={{ children: item.label }}
            >
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>

      <SidebarFooter className="p-2">
        <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip={{children: "Settings"}} isActive={pathname === '/settings'}>
                <Link href="/settings">
                    <Settings />
                    <span>Settings</span>
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarFooter>
    </Sidebar>
  )
}
