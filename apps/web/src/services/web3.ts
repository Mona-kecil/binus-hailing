import Web3 from 'web3';
import contractArtifact from '../../../../packages/contract/out/BinusHailing.sol/BinusHailing.json';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS as string;
const PRICE_PER_KM = 0.0002; // ETH per km

export function generateRandomDistance(): number {
  return Math.floor(Math.random() * 45) + 5; // 5-50 km
}

export function calculatePrice(distanceKm: number): string {
  return (distanceKm * PRICE_PER_KM).toFixed(4);
}

export interface Driver {
  driverAddress: string;
  name: string;
  licensePlate: string;
  vehicleType: string;
  pricePerKm: bigint;
  isActive: boolean;
  registrationTime: bigint;
}

export interface Ride {
  rideId: bigint;
  rider: string;
  driver: string;
  pickupLocation: string;
  destinationLocation: string;
  estimatedDistance: bigint;
  totalPrice: bigint;
  status: number;
  createdTime: bigint;
  fundedTime: bigint;
  startTime: bigint;
  completedTime: bigint;
  notes: string;
  cancellationReason: string;
}

export interface NetworkInfo {
  chainId: number;
  networkName: string;
  account: string;
  balance: string;
}

export const RideStatus = {
  Requested: 0,
  Accepted: 1,
  Funded: 2,
  Started: 3,
  CompletedByDriver: 4,
  Finalized: 5,
  Cancelled: 6,
} as const;

export const RideStatusLabels: Record<number, string> = {
  0: 'Requested',
  1: 'Accepted',
  2: 'Funded',
  3: 'Started',
  4: 'Awaiting Confirmation',
  5: 'Finalized',
  6: 'Cancelled',
};

const NETWORK_NAMES: Record<number, string> = {
  1: 'Ethereum Mainnet',
  11155111: 'Sepolia Testnet',
  5: 'Goerli Testnet',
  137: 'Polygon Mainnet',
  80001: 'Mumbai Testnet',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type BinusHailingContract = any;

class Web3Service {
  private web3: Web3 | null = null;
  private contract: BinusHailingContract = null;
  private account: string | null = null;

  async connect(): Promise<NetworkInfo> {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask is not installed');
    }

    if (!CONTRACT_ADDRESS) {
      throw new Error('Contract address not configured. Create apps/web/.env with VITE_CONTRACT_ADDRESS');
    }

    this.web3 = new Web3(window.ethereum);
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    this.account = accounts[0];

    this.contract = new this.web3.eth.Contract(
      contractArtifact.abi,
      CONTRACT_ADDRESS
    );

    const chainId = Number(await this.web3.eth.getChainId());
    const balance = await this.web3.eth.getBalance(this.account);

    return {
      chainId,
      networkName: NETWORK_NAMES[chainId] || `Chain ${chainId}`,
      account: this.account,
      balance: this.web3.utils.fromWei(balance, 'ether'),
    };
  }

  getAccount(): string | null {
    return this.account;
  }

  getContractAddress(): string {
    return CONTRACT_ADDRESS || '';
  }

  async getNetworkInfo(): Promise<NetworkInfo | null> {
    if (!this.web3 || !this.account) return null;
    
    const chainId = Number(await this.web3.eth.getChainId());
    const balance = await this.web3.eth.getBalance(this.account);

    return {
      chainId,
      networkName: NETWORK_NAMES[chainId] || `Chain ${chainId}`,
      account: this.account,
      balance: this.web3.utils.fromWei(balance, 'ether'),
    };
  }

  async registerDriver(
    name: string,
    licensePlate: string,
    vehicleType: string,
    pricePerKm: string
  ): Promise<void> {
    if (!this.contract || !this.account) throw new Error('Not connected');
    
    const priceInWei = this.web3!.utils.toWei(pricePerKm, 'ether');
    await this.contract.methods
      .registerDriver(name, licensePlate, vehicleType, priceInWei)
      .send({ from: this.account });
  }

  async getDriver(address: string): Promise<Driver> {
    if (!this.contract) throw new Error('Not connected');
    return await this.contract.methods.getDriver(address).call();
  }

  async deactivateDriver(): Promise<void> {
    if (!this.contract || !this.account) throw new Error('Not connected');
    await this.contract.methods.deactivateDriver().send({ from: this.account });
  }

  async getAllDrivers(): Promise<Driver[]> {
    if (!this.contract) throw new Error('Not connected');
    try {
      const addresses: string[] = await this.contract.methods.getAllDriverAddresses().call();
      const drivers = await Promise.all(
        addresses.map(addr => this.contract.methods.getDriver(addr).call())
      );
      return drivers.filter((d: Driver) => d.isActive);
    } catch {
      return [];
    }
  }

  async requestRide(
    pickupLocation: string,
    destinationLocation: string,
    estimatedDistance: string,
    totalPrice: string,
    notes: string
  ): Promise<void> {
    if (!this.contract || !this.account) throw new Error('Not connected');
    
    const priceInWei = this.web3!.utils.toWei(totalPrice, 'ether');
    await this.contract.methods
      .requestRide(pickupLocation, destinationLocation, estimatedDistance, priceInWei, notes)
      .send({ from: this.account });
  }

  async getRide(rideId: number): Promise<Ride> {
    if (!this.contract) throw new Error('Not connected');
    return await this.contract.methods.getRide(rideId).call();
  }

  async getTotalRides(): Promise<number> {
    if (!this.contract) throw new Error('Not connected');
    try {
      const count = await this.contract.methods.getRideIdCounter().call();
      return Number(count) - 1; // Counter starts at 1, so total rides = counter - 1
    } catch {
      return 0;
    }
  }

  async getAllRides(): Promise<Ride[]> {
    if (!this.contract) throw new Error('Not connected');
    try {
      const rideCounter = await this.contract.methods.getRideIdCounter().call();
      const maxRideId = Number(rideCounter) - 1;
      const rides: Ride[] = [];
      for (let i = 1; i <= maxRideId; i++) {
        try {
          const ride = await this.getRide(i);
          rides.push(ride);
        } catch {
          // Skip invalid rides
        }
      }
      return rides.sort((a, b) => Number(b.createdTime - a.createdTime));
    } catch {
      return [];
    }
  }

  async getRiderRides(address: string): Promise<bigint[]> {
    if (!this.contract) throw new Error('Not connected');
    return await this.contract.methods.getRiderRides(address).call();
  }

  async getDriverRides(address: string): Promise<bigint[]> {
    if (!this.contract) throw new Error('Not connected');
    return await this.contract.methods.getDriverRides(address).call();
  }

  async acceptRide(rideId: number): Promise<void> {
    if (!this.contract || !this.account) throw new Error('Not connected');
    await this.contract.methods.acceptRide(rideId).send({ from: this.account });
  }

  async fundRide(rideId: number, amount: string): Promise<void> {
    if (!this.contract || !this.account) throw new Error('Not connected');
    const amountInWei = this.web3!.utils.toWei(amount, 'ether');
    await this.contract.methods.fundRide(rideId).send({ from: this.account, value: amountInWei });
  }

  async startRide(rideId: number): Promise<void> {
    if (!this.contract || !this.account) throw new Error('Not connected');
    await this.contract.methods.startRide(rideId).send({ from: this.account });
  }

  async completeRide(rideId: number): Promise<void> {
    if (!this.contract || !this.account) throw new Error('Not connected');
    await this.contract.methods.completeRide(rideId).send({ from: this.account });
  }

  async confirmArrival(rideId: number): Promise<void> {
    if (!this.contract || !this.account) throw new Error('Not connected');
    await this.contract.methods.confirmArrival(rideId).send({ from: this.account });
  }

  async cancelRide(rideId: number, reason: string): Promise<void> {
    if (!this.contract || !this.account) throw new Error('Not connected');
    await this.contract.methods.cancelRide(rideId, reason).send({ from: this.account });
  }

  formatWei(wei: bigint): string {
    if (!this.web3) return '0';
    return this.web3.utils.fromWei(wei.toString(), 'ether');
  }
}

export const web3Service = new Web3Service();
