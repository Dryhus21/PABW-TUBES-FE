import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard-layout" style={{display:'flex', minHeight:'100vh'}}>
      <Sidebar />
      <div className="dashboard-shell">
        <DashboardHeader />
        <main className="dashboard-main">{children}</main>
      </div>
    </div>
  )
}
