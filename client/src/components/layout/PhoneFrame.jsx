import Footer from '../layout/Footer';

export default function PhoneFrame({ children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
      <div className="phone-frame">
        <div className="phone-screen">
          <div className="dynamic-island" />
          <div className="screen-content" style={{ display: 'flex', flexDirection: 'column' }}>
            {children}
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}