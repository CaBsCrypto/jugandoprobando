import { useState } from 'react';
import { PetProtocolSDK } from '@pet-protocol/sdk';
import './App.css';

// Initialize SDK
const sdk = new PetProtocolSDK("TESTNET");

function App() {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const addr = await sdk.connectWallet();
      setAddress(addr);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to connect");
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="app-container">
      <div className="glass-panel">
        <h1 className="title">Pet Protocol</h1>
        <p className="subtitle">Web3 Educational Journey</p>

        <div className="content-area">
          {!address ? (
            <div className="connect-wrapper">
              <p>Connect your wallet to begin your adventure.</p>
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="primary-btn"
              >
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </button>
            </div>
          ) : (
            <div className="dashboard-preview">
              <div className="status-badge">Connected</div>
              <code className="address-hash" title={address}>
                {address.slice(0, 6)}...{address.slice(-6)}
              </code>
              <div className="pet-placeholder">
                <p>No Pet Found</p>
                <button className="secondary-btn">Mint Pet (Coming Soon)</button>
              </div>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}
        </div>
      </div>
    </div>
  );
}

export default App;
