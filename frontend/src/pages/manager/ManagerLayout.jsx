import React, { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Menu, X } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../../components/layout/Sidebar'
import NotificationBell from '../../components/layout/NotificationBell'

export default function ManagerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <main className="flex min-h-screen bg-white text-primary">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-hairline bg-white lg:flex lg:flex-col">
        <Sidebar />
      </aside>

      <section className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-hairline bg-white px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-md border border-hairline text-primary hover:bg-soft-stone lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="font-mono-label text-deep-green">Manager Console</p>
              <h1 className="font-display text-lg font-medium leading-tight text-primary">Operations Panel</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </div>
      </section>

      <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm lg:hidden" />
          <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-72 bg-white text-primary lg:hidden transition duration-300">
            <Dialog.Title className="sr-only">Manager Navigation Menu</Dialog.Title>
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-3 z-50 grid h-10 w-10 place-items-center rounded-full border border-hairline bg-white text-muted hover:text-primary"
              aria-label="Close navigation menu"
            >
              <X size={20} />
            </button>
            <Sidebar onCloseMobile={() => setMobileOpen(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  )
}
