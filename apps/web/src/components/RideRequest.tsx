import { useState, useEffect } from 'react';
import { web3Service, generateRandomDistance, calculatePrice } from '../services/web3';

interface Props {
  onRideRequested: () => void;
}

export function RideRequest({ onRideRequested }: Props) {
  const [pickupLocation, setPickupLocation] = useState('');
  const [destinationLocation, setDestinationLocation] = useState('');
  const [estimatedDistance, setEstimatedDistance] = useState(0);
  const [totalPrice, setTotalPrice] = useState('0');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const distance = generateRandomDistance();
    setEstimatedDistance(distance);
    setTotalPrice(calculatePrice(distance));
  }, [pickupLocation, destinationLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await web3Service.requestRide(
        pickupLocation,
        destinationLocation,
        estimatedDistance.toString(),
        totalPrice,
        notes
      );
      setSuccess(true);
      setPickupLocation('');
      setDestinationLocation('');
      setNotes('');
      const newDistance = generateRandomDistance();
      setEstimatedDistance(newDistance);
      setTotalPrice(calculatePrice(newDistance));
      onRideRequested();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request ride');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-stone-900 mb-4">Request a Ride</h3>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          value={pickupLocation}
          onChange={(e) => setPickupLocation(e.target.value)}
          placeholder="Pickup Location"
          required
          className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
        />
        
        <input
          type="text"
          value={destinationLocation}
          onChange={(e) => setDestinationLocation(e.target.value)}
          placeholder="Destination"
          required
          className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
        />

        <div className="flex items-center justify-between px-3 py-2.5 bg-stone-100 border border-stone-200 rounded-lg">
          <div>
            <span className="text-xs text-stone-500">Distance: </span>
            <span className="text-sm font-medium text-stone-900">{estimatedDistance} km</span>
          </div>
          <div>
            <span className="text-xs text-stone-500">Price: </span>
            <span className="text-sm font-mono font-semibold text-orange-600">{totalPrice} ETH</span>
          </div>
        </div>

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes (optional)"
          rows={2}
          className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-400 resize-none"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2.5 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
        >
          {loading ? 'Requesting...' : 'Request Ride'}
        </button>

        {error && (
          <div className="px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}
        {success && (
          <div className="px-3 py-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg">
            Ride requested successfully
          </div>
        )}
      </form>
    </div>
  );
}
