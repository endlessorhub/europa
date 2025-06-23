import Link from "next/link"
import { Bell, ChevronDown, Menu, Moon, Settings, User } from "lucide-react"
import { Button } from "./button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-exchange-border bg-exchange-bg">
      <div className="container flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold text-exchange-primary">EUROPA</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="#"
              className="text-sm font-medium text-exchange-text-secondary hover:text-exchange-text-primary"
            >
              Markets
            </Link>
            <Link
              href="#"
              className="text-sm font-medium text-exchange-text-secondary hover:text-exchange-text-primary"
            >
              Trade
            </Link>
            <Link
              href="#"
              className="text-sm font-medium text-exchange-text-secondary hover:text-exchange-text-primary"
            >
              Derivatives
            </Link>
            <Link
              href="#"
              className="text-sm font-medium text-exchange-text-secondary hover:text-exchange-text-primary"
            >
              Earn
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-exchange-text-secondary hover:text-exchange-text-primary"
                >
                  More <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="bg-exchange-bg-lighter border-exchange-border">
                <DropdownMenuItem>NFT</DropdownMenuItem>
                <DropdownMenuItem>Academy</DropdownMenuItem>
                <DropdownMenuItem>Institutional</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-exchange-text-secondary">
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-exchange-text-secondary">
            <Settings className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-exchange-text-secondary">
            <Moon className="h-5 w-5" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-exchange-bg-lighter border-exchange-border">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-exchange-border" />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Wallet</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuSeparator className="bg-exchange-border" />
              <DropdownMenuItem>Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="outline"
            size="sm"
            className="hidden md:flex border-exchange-border text-exchange-text-primary"
          >
            Log In
          </Button>
          <Button size="sm" className="hidden md:flex bg-exchange-primary hover:bg-exchange-secondary text-white">
            Sign Up
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
