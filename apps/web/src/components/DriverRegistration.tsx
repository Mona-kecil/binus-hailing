import { useState, useEffect } from 'react';
import { web3Service, type Driver } from '../services/web3';

interface Props {
  account: string;
  onRegistered?: () => void;
}

export function DriverRegistration({ account, onRegistered }: Props) {
  const [name, setName] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [pricePerKm, setPricePerKm] = useState('0.0002');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [driver, setDriver] = useState<Driver | null>(null);

  useEffect(() => {
    loadDriver();
  }, [account]);

  const loadDriver = async () => {
    try {
      const d = await web3Service.getDriver(account);
      if (d.driverAddress !== '0x0000000000000000000000000000000000000000') {
        setDriver(d);
      }
    } catch {
      // Not registered
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await web3Service.registerDriver(name, licensePlate, vehicleType, pricePerKm);
      setSuccess(true);
      setName('');
      setLicensePlate('');
      setVehicleType('');
      setPricePerKm('0.0002');
      loadDriver();
      onRegistered?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async () => {
    if (!confirm('Are you sure you want to deactivate your driver status?')) return;
    setLoading(true);
    setError(null);
    try {
      await web3Service.deactivateDriver();
      setDriver(null);
      onRegistered?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to deactivate');
    } finally {
      setLoading(false);
    }
  };

  if (driver?.isActive) {
    return (
      <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-stone-900">Driver Status</h3>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium text-emerald-700 bg-emerald-100 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Registered
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between py-2 border-b border-stone-100">
            <span className="text-sm text-stone-500">Name</span>
            <span className="text-sm font-medium text-stone-900">{driver.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-stone-100">
            <span className="text-sm text-stone-500">Vehicle</span>
            <span className="text-sm text-stone-900">{driver.vehicleType}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-stone-100">
            <span className="text-sm text-stone-500">License</span>
            <span className="text-sm font-mono text-stone-900">{driver.licensePlate}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-stone-100">
            <span className="text-sm text-stone-500">Rate</span>
            <span className="text-sm font-mono font-medium text-orange-600">
              {web3Service.formatWei(driver.pricePerKm)} ETH/km
            </span>
          </div>
        </div>

        <button
          onClick={handleDeactivate}
          disabled={loading}
          className="w-full mt-4 px-4 py-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
        >
          {loading ? 'Deactivating...' : 'Deactivate Driver Status'}
        </button>

        {error && (
          <div className="mt-3 px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-stone-900 mb-4">Register as Driver</h3>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full Name"
          required
          className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
        />

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={licensePlate}
            onChange={(e) => setLicensePlate(e.target.value)}
            placeholder="License Plate"
            required
            className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 font-mono placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
          />
          <input
            type="text"
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            placeholder="Vehicle Type"
            required
            className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
          />
        </div>

        <div className="relative">
          <input
            type="number"
            step="0.0001"
            value={pricePerKm}
            onChange={(e) => setPricePerKm(e.target.value)}
            placeholder="Price per km"
            required
            className="w-full px-3 py-2.5 pr-16 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-stone-500">ETH/km</span>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2.5 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800 transition-colors disabled:opacity-50"
        >
          {loading ? 'Registering...' : 'Register'}
        </button>

        {error && (
          <div className="px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}
        {success && (
          <div className="px-3 py-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg">
            Successfully registered as driver
          </div>
        )}
      </form>
    </div>
  );
}
