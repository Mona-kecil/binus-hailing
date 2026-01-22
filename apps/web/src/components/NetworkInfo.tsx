import type { NetworkInfo as NetworkInfoType } from '../services/web3';

interface Props {
  info: NetworkInfoType;
  contractAddress: string;
}

export function NetworkInfo({ info, contractAddress }: Props) {
  const isSepolia = info.chainId === 11155111;

  return (
    <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-stone-900 mb-4 flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${isSepolia ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        Network Connection
      </h3>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between py-2 border-b border-stone-100">
          <span className="text-sm text-stone-500">Network</span>
          <span className={`text-sm font-medium ${isSepolia ? 'text-emerald-600' : 'text-amber-600'}`}>
            {info.networkName}
          </span>
        </div>
        
        <div className="flex items-center justify-between py-2 border-b border-stone-100">
          <span className="text-sm text-stone-500">Chain ID</span>
          <span className="text-sm font-mono text-stone-900">{info.chainId}</span>
        </div>
        
        <div className="flex items-center justify-between py-2 border-b border-stone-100">
          <span className="text-sm text-stone-500">Account</span>
          <span className="text-sm font-mono text-stone-900">
            {info.account.slice(0, 6)}...{info.account.slice(-4)}
          </span>
        </div>
        
        <div className="flex items-center justify-between py-2 border-b border-stone-100">
          <span className="text-sm text-stone-500">Balance</span>
          <span className="text-sm font-mono font-medium text-stone-900">
            {parseFloat(info.balance).toFixed(4)} ETH
          </span>
        </div>

        <div className="flex items-center justify-between py-2">
          <span className="text-sm text-stone-500">Contract</span>
          <span className="text-xs font-mono text-stone-600">
            {contractAddress.slice(0, 6)}...{contractAddress.slice(-4)}
          </span>
        </div>
      </div>

      {!isSepolia && (
        <div className="mt-4 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-xs text-amber-700">
            Please switch to Sepolia Testnet in MetaMask
          </p>
        </div>
      )}
    </div>
  );
}
