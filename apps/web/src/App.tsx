import { useState } from 'react';
import { PetProtocolSDK } from '@pet-protocol/sdk';
import './App.css';

// Contract ID from deployment
const CONTRACT_ID = "CDHXLXAH5OJLQIWIMOQOJLOF5S35D2NOLGPYNDZ225OIWWTPRJCUAZXK";
const sdk = new PetProtocolSDK(CONTRACT_ID, "https://soroban-testnet.stellar.org", "TESTNET");

interface Pet {
  name: string;
  level: number;
  owner: string;
}

function App() {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pet State
  const [pet, setPet] = useState<Pet | null>(null);
  const [isLoadingPet, setIsLoadingPet] = useState(false);
  const [petNameInput, setPetNameInput] = useState("");
  const [isMinting, setIsMinting] = useState(false);

  const fetchPet = async (addr: string) => {
    setIsLoadingPet(true);
    try {
      const petData = await sdk.getPet(addr);
      if (petData) {
        // Struct { name: Symbol, level: u32, owner: Address }
        // Depending on SDK/Soroban version, Symbol might need conversion or is string.
        // Assuming scValToNative returns string for Symbol or we might need handling.
        // If it returns bytes/buffer for symbol, we convert. 
        // For MVP let's assume standard behavior.
        setPet(petData);
      }
    } catch (e) {
      console.log("No pet found or error", e);
    } finally {
      setIsLoadingPet(false);
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const addr = await sdk.connectWallet();
      setAddress(addr);
      fetchPet(addr);
    } catch (err) {
      const e = err as Error;
      console.error(e);
      setError(e.message || "Failed to connect");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleMint = async () => {
    if (!petNameInput) return;
    setIsMinting(true);
    setError(null);
    try {
      const hash = await sdk.mintPet(petNameInput);
      console.log("Mint tx:", hash);
      // Refresh pet
      if (address) await fetchPet(address);
    } catch (err) {
      const e = err as Error;
      console.error("Mint failed", e);
      setError("Mint failed: " + (e.message || "Unknown error"));
    } finally {
      setIsMinting(false);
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
            <div className="dashboard">
              <div className="user-info">
                <div className="status-badge">Connected</div>
                <code className="address-hash" title={address}>
                  {address.slice(0, 4)}...{address.slice(-4)}
                </code>
              </div>

              <div className="pet-section">
                {isLoadingPet ? (
                  <div className="loading">Looking for your pet...</div>
                ) : pet ? (
                  <div className="pet-card">
                    <div className="pet-visual">🥚</div>
                    <h2>{pet.name.toString()}</h2>
                    <div className="pet-stats">
                      <div className="stat">
                        <span className="label">Level</span>
                        <span className="value">{pet.level.toString()}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mint-area">
                    <p>You don't have a pet yet!</p>
                    <input
                      type="text"
                      placeholder="Name your companion..."
                      value={petNameInput}
                      onChange={(e) => setPetNameInput(e.target.value)}
                      className="input-field"
                      disabled={isMinting}
                    />
                    <button
                      className="primary-btn mint-btn"
                      onClick={handleMint}
                      disabled={isMinting || !petNameInput}
                    >
                      {isMinting ? 'Minting...' : 'Mint Pet'}
                    </button>
                  </div>
                )}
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
