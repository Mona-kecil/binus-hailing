import { useState, useEffect } from 'react';
import { web3Service, type Ride, RideStatusLabels } from '../services/web3';

interface Props {
  account: string;
  refreshTrigger: number;
  onRefresh: () => void;
}

const statusStyles: Record<number, string> = {
  0: 'bg-stone-100 text-stone-600',
  1: 'bg-blue-100 text-blue-700',
  2: 'bg-amber-100 text-amber-700',
  3: 'bg-purple-100 text-purple-700',
  4: 'bg-teal-100 text-teal-700',
  5: 'bg-emerald-100 text-emerald-700',
  6: 'bg-red-100 text-red-700',
};

export function RideList({ account, refreshTrigger, onRefresh }: Props) {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    loadRides();
  }, [refreshTrigger]);

  const loadRides = async () => {
    setLoading(true);
    try {
      const allRides = await web3Service.getAllRides();
      setRides(allRides);
    } catch (err) {
      console.error('Failed to load rides:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action: string, ride: Ride) => {
    setActionLoading(Number(ride.rideId));
    try {
      switch (action) {
        case 'accept':
          await web3Service.acceptRide(Number(ride.rideId));
          break;
        case 'fund':
          await web3Service.fundRide(Number(ride.rideId), web3Service.formatWei(ride.totalPrice));
          break;
        case 'start':
          await web3Service.startRide(Number(ride.rideId));
          break;
        case 'complete':
          await web3Service.completeRide(Number(ride.rideId));
          break;
        case 'confirm':
          await web3Service.confirmArrival(Number(ride.rideId));
          break;
      }
      onRefresh();
    } catch (err) {
      console.error('Action failed:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const isRider = (ride: Ride) => ride.rider.toLowerCase() === account.toLowerCase();
  const isDriver = (ride: Ride) => ride.driver.toLowerCase() === account.toLowerCase();

  const getActionButton = (ride: Ride) => {
    const isLoading = actionLoading === Number(ride.rideId);
    const btnClass = "px-3 py-1.5 text-xs font-medium rounded-lg transition-colors disabled:opacity-50";
    const status = Number(ride.status);
    
    // Status 0: Requested - Driver can Accept
    if (status === 0 && !isRider(ride)) {
      return (
        <button
          onClick={() => handleAction('accept', ride)}
          disabled={isLoading}
          className={`${btnClass} bg-blue-500 text-white hover:bg-blue-600`}
        >
          {isLoading ? '...' : 'Accept'}
        </button>
      );
    }
    
    // Status 1: Accepted - Rider can Fund
    if (status === 1 && isRider(ride)) {
      return (
        <button
          onClick={() => handleAction('fund', ride)}
          disabled={isLoading}
          className={`${btnClass} bg-amber-500 text-white hover:bg-amber-600`}
        >
          {isLoading ? '...' : 'Fund'}
        </button>
      );
    }
    
    // Status 2: Funded - Driver can Start
    if (status === 2 && isDriver(ride)) {
      return (
        <button
          onClick={() => handleAction('start', ride)}
          disabled={isLoading}
          className={`${btnClass} bg-purple-500 text-white hover:bg-purple-600`}
        >
          {isLoading ? '...' : 'Start Ride'}
        </button>
      );
    }
    
    // Status 3: Started - Driver can Complete
    if (status === 3 && isDriver(ride)) {
      return (
        <button
          onClick={() => handleAction('complete', ride)}
          disabled={isLoading}
          className={`${btnClass} bg-teal-500 text-white hover:bg-teal-600`}
        >
          {isLoading ? '...' : 'Complete'}
        </button>
      );
    }
    
    // Status 4: CompletedByDriver - Rider can Confirm (finalizes and releases funds)
    if (status === 4 && isRider(ride)) {
      return (
        <button
          onClick={() => handleAction('confirm', ride)}
          disabled={isLoading}
          className={`${btnClass} bg-emerald-500 text-white hover:bg-emerald-600`}
        >
          {isLoading ? '...' : 'Confirm Arrival'}
        </button>
      );
    }

    return null;
  };

  return (
    <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-stone-900">All Rides</h3>
        <button
          onClick={loadRides}
          disabled={loading}
          className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded transition-colors"
        >
          <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {loading && rides.length === 0 ? (
        <div className="py-8 text-center">
          <div className="w-6 h-6 border-2 border-stone-200 border-t-stone-500 rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm text-stone-500">Loading...</p>
        </div>
      ) : rides.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-stone-500">No rides yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200">
                <th className="text-left py-2 px-2 text-xs font-medium text-stone-500">ID</th>
                <th className="text-left py-2 px-2 text-xs font-medium text-stone-500">Route</th>
                <th className="text-left py-2 px-2 text-xs font-medium text-stone-500">Price</th>
                <th className="text-left py-2 px-2 text-xs font-medium text-stone-500">Status</th>
                <th className="text-left py-2 px-2 text-xs font-medium text-stone-500">Role</th>
                <th className="text-right py-2 px-2 text-xs font-medium text-stone-500">Action</th>
              </tr>
            </thead>
            <tbody>
              {rides.map((ride) => (
                <tr key={Number(ride.rideId)} className="border-b border-stone-100 hover:bg-stone-50">
                  <td className="py-3 px-2 font-mono text-stone-900">#{Number(ride.rideId)}</td>
                  <td className="py-3 px-2">
                    <div className="text-stone-900 truncate max-w-[120px]">{ride.pickupLocation}</div>
                    <div className="text-stone-500 text-xs truncate max-w-[120px]">→ {ride.destinationLocation}</div>
                  </td>
                  <td className="py-3 px-2 font-mono text-orange-600">
                    {web3Service.formatWei(ride.totalPrice)} ETH
                  </td>
                  <td className="py-3 px-2">
                    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded ${statusStyles[Number(ride.status)] || 'bg-stone-100 text-stone-600'}`}>
                      {RideStatusLabels[Number(ride.status)]}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    {isRider(ride) && (
                      <span className="text-xs text-blue-600 font-medium">Rider</span>
                    )}
                    {isDriver(ride) && (
                      <span className="text-xs text-amber-600 font-medium">Driver</span>
                    )}
                    {!isRider(ride) && !isDriver(ride) && (
                      <span className="text-xs text-stone-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-2 text-right">
                    {getActionButton(ride)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
