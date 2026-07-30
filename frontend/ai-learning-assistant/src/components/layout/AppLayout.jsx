import Sidebar from './Sidebar';
import Header from './Header';

const AppLayout = ({ children }) => {
  return (
    <div style={{ display: 'flex', height: '100vh', background: '#04080F', color: '#EEF5FF', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Header />
        <main style={{ flex: 1, overflowX: 'hidden', overflowY: 'auto', padding: '28px 28px' }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
