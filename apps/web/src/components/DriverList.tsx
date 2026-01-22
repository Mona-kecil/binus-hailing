import { useState, useEffect } from 'react';
import { web3Service, type Driver } from '../services/web3';

interface Props {
  refreshTrigger: number;
}

export function DriverList({ refreshTrigger }: Props) {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDrivers();
  }, [refreshTrigger]);

  const loadDrivers = async () => {
    setLoading(true);
    try {
      const allDrivers = await web3Service.getAllDrivers();
      setDrivers(allDrivers);
    } catch (err) {
      console.error('Failed to load drivers:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-stone-900">Registered Drivers</h3>
        <button
          onClick={loadDrivers}
          disabled={loading}
          className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded transition-colors"
        >
          <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {loading && drivers.length === 0 ? (
        <div className="py-8 text-center">
          <div className="w-6 h-6 border-2 border-stone-200 border-t-stone-500 rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm text-stone-500">Loading...</p>
        </div>
      ) : drivers.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-stone-500">No drivers registered yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {drivers.map((driver) => (
            <div
              key={driver.driverAddress}
              className="p-3 bg-stone-50 border border-stone-200 rounded-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-sm text-stone-900">{driver.name}</span>
                <span className="text-xs font-mono text-orange-600">
                  {web3Service.formatWei(driver.pricePerKm)} ETH/km
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-stone-500">
                  {driver.driverAddress.slice(0, 8)}...{driver.driverAddress.slice(-6)}
                </span>
                <span className="text-stone-500">
                  {driver.vehicleType} • {driver.licensePlate}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
