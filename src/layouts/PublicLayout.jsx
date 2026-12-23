import Header from '../components/Header'
import Footer from '../components/Footer'

export default function PublicLayout({ children, transparentHeader = false }) {
  return (
    <div style={{display:'flex',flexDirection:'column',minHeight:'100vh'}}>
      <Header transparent={transparentHeader} />
      <main style={{flex:1}}>{children}</main>
      <Footer />
    </div>
  )
}
