"use client"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { usePathname } from "next/navigation"
import { UserMenu } from "./user-menu"

const getTitleFromPathname = (pathname: string): string => {
  if (pathname === "/") return "Dashboard"
  const title = pathname.split("/").pop()?.replace(/-/g, " ") || ""
  return title.charAt(0).toUpperCase() + title.slice(1)
}

export function Header() {
  const pathname = usePathname()
  const title = getTitleFromPathname(pathname)

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <h1 className="flex-1 text-xl font-semibold tracking-tight">{title}</h1>
      <UserMenu />
    </header>
  )
}
