import { Sidebar } from './Sidebar'
import { Topbar }  from './Topbar'

export function Layout({ children, title, titleHighlight, currentPage }) {
  return (
    <>
      <Sidebar currentPage={currentPage} />
      <Topbar  title={title} titleHighlight={titleHighlight} />
      <main className="main">{children}</main>
    </>
  )
}
