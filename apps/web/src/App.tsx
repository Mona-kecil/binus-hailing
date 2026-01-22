import { useState } from 'react';
import { web3Service, type NetworkInfo as NetworkInfoType } from './services/web3';
import { NetworkInfo } from './components/NetworkInfo';
import { DriverRegistration } from './components/DriverRegistration';
import { DriverList } from './components/DriverList';
import { RideRequest } from './components/RideRequest';
import { RideList } from './components/RideList';

function App() {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfoType | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);
    try {
      const info = await web3Service.connect();
      setNetworkInfo(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect');
    } finally {
      setConnecting(false);
    }
  };

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FAF8F5' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');
        .font-serif-editorial { font-family: 'Instrument Serif', Georgia, serif; }
      `}</style>

      {/* Header */}
      <header className="border-b" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1">
              <span className="font-serif-editorial text-2xl text-stone-900">Binus</span>
              <span className="font-serif-editorial text-2xl italic text-orange-500">Hailing</span>
            </div>
            
            {networkInfo ? (
              <div className="flex items-center gap-3 px-4 py-2 bg-stone-100 border border-stone-200 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm text-stone-600">
                  {networkInfo.account.slice(0, 6)}...{networkInfo.account.slice(-4)}
                </span>
                <span className="text-xs font-mono text-stone-500">
                  {networkInfo.networkName}
                </span>
              </div>
            ) : (
              <button
                onClick={handleConnect}
                disabled={connecting}
                className="px-5 py-2.5 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800 transition-colors disabled:opacity-50"
              >
                {connecting ? 'Connecting...' : 'Connect MetaMask'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {!networkInfo ? (
          /* Landing / Connect Screen */
          <div className="max-w-xl mx-auto text-center py-16">
            <p className="text-xs uppercase tracking-widest text-orange-500 mb-4">
              Web3 Ride Sharing on Sepolia
            </p>
            <h1 className="font-serif-editorial text-5xl text-stone-900 mb-6">
              Decentralized <em>Mobility</em>
            </h1>
            <p className="text-stone-600 mb-8 leading-relaxed">
              Connect your MetaMask wallet to interact with the BinusHailing smart contract 
              on the Ethereum Sepolia testnet.
            </p>
            
            <button
              onClick={handleConnect}
              disabled={connecting}
              className="px-8 py-4 bg-stone-900 text-white font-medium rounded-xl hover:bg-stone-800 transition-colors disabled:opacity-50"
            >
              {connecting ? 'Connecting to MetaMask...' : 'Connect MetaMask Wallet'}
            </button>

            {error && (
              <div className="mt-6 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="mt-16 grid grid-cols-3 gap-6 text-left">
              {[
                { step: '1', title: 'Connect Wallet', desc: 'Link your MetaMask to Sepolia' },
                { step: '2', title: 'Register / Request', desc: 'Become a driver or request rides' },
                { step: '3', title: 'On-Chain Actions', desc: 'Accept, Fund, Complete, Confirm' },
              ].map((item) => (
                <div key={item.step} className="p-4 bg-white border border-stone-200 rounded-xl">
                  <span className="text-xs font-medium text-orange-500">{item.step}</span>
                  <h3 className="font-medium text-stone-900 mt-1">{item.title}</h3>
                  <p className="text-sm text-stone-500 mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Dashboard */
          <div className="space-y-8">
            {/* Section Header */}
            <div>
              <p className="text-xs uppercase tracking-widest text-orange-500 mb-2">Dashboard</p>
              <h1 className="font-serif-editorial text-3xl text-stone-900">BinusHailing dApp</h1>
            </div>

            {/* Top Row: Network + Driver Registration + Request Ride */}
            <div className="grid lg:grid-cols-3 gap-6">
              <NetworkInfo 
                info={networkInfo} 
                contractAddress={web3Service.getContractAddress()} 
              />
              <DriverRegistration 
                account={networkInfo.account} 
                onRegistered={handleRefresh}
              />
              <RideRequest onRideRequested={handleRefresh} />
            </div>

            {/* Bottom Row: Driver List + Ride List */}
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4">
                <DriverList refreshTrigger={refreshTrigger} />
              </div>
              <div className="lg:col-span-8">
                <RideList 
                  account={networkInfo.account} 
                  refreshTrigger={refreshTrigger}
                  onRefresh={handleRefresh}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-auto py-6" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between text-sm text-stone-500">
            <span>BinusHailing — Ethereum Sepolia Testnet</span>
            <span className="font-mono text-xs">Smart Contract Demo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
