import LayoutHeader from './header'
import LayoutSidebar from './sidebar'
import { Outlet } from 'react-router-dom'
const Layout = () => {
  return (
    <div className="size-full flex flex-col bg-gray-50">
      <header className="w-full h-12 ">
        <LayoutHeader />
      </header>
      <main className="flex-1 flex overflow-hidden">
        <aside className="bg-white border-r border-gray-200 h-full">
          <LayoutSidebar />
        </aside>
        <section className="flex-1 overflow-auto bg-gray-100">
          <Outlet />
        </section>
      </main>
    </div>
  )
}

export default Layout
