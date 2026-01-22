// SPDX-License-Identifier: MIT
pragma solidity ^0.8.33;

/**
 * @title BinusHailing
 * @dev Smart Contract untuk aplikasi ride-sharing terdesentralisasi berbasis Ethereum
 * @notice Contract ini mengelola registrasi driver, pesanan, dan pembayaran dengan escrow
 */

contract BinusHailing {
    
    // ==================== ENUMS ====================
    
    /**
     * @dev Status pesanan ride
     */
    enum RideStatus {
        Requested,              // 0
        Accepted,               // 1
        Funded,                 // 2
        Started,                // 3
        CompletedByDriver,      // 4
        Finalized,              // 5
        Cancelled               // 6
    }
    
    // ==================== STRUCTS ====================
    
    /**
     * @dev Struktur data untuk Driver
     */
    struct Driver {
        address driverAddress;
        string name;
        string licensePlate;
        string vehicleType;
        uint256 pricePerKm;
        bool isActive;
        uint256 registrationTime;
    }
    
    /**
     * @dev Struktur data untuk Ride (Pesanan Perjalanan)
     */
    struct Ride {
        uint256 rideId;
        address rider;
        address driver;
        string pickupLocation;
        string destinationLocation;
        uint256 estimatedDistance;
        uint256 totalPrice;
        RideStatus status;
        uint256 createdTime;
        uint256 fundedTime;
        uint256 completedTime;
        string notes;
    }
    
    // ==================== STATE VARIABLES ====================
    
    mapping(address => Driver) public drivers;
    mapping(uint256 => Ride) public rides;
    mapping(address => uint256[]) public riderRides;
    mapping(address => uint256[]) public driverRides;
    mapping(uint256 => uint256) public escrowBalance;
    
    address[] public driverAddresses;
    mapping(address => bool) public isDriverRegistered;
    
    uint256 private rideIdCounter = 1;
    address public contractOwner;
    uint256 public platformFeePercentage = 5;
    
    // ==================== EVENTS ====================
    
    event DriverRegistered(
        address indexed driverAddress,
        string name,
        string licensePlate,
        uint256 timestamp
    );
    
    event RideRequested(
        uint256 indexed rideId,
        address indexed rider,
        string pickupLocation,
        string destinationLocation,
        uint256 totalPrice,
        uint256 timestamp
    );
    
    event RideAccepted(
        uint256 indexed rideId,
        address indexed driver,
        uint256 timestamp
    );
    
    event RideFunded(
        uint256 indexed rideId,
        uint256 amount,
        uint256 timestamp
    );
    
    event RideStarted(
        uint256 indexed rideId,
        address indexed driver,
        uint256 timestamp
    );
    
    event RideCompletedByDriver(
        uint256 indexed rideId,
        uint256 timestamp
    );
    
    event RideFinalized(
        uint256 indexed rideId,
        address indexed driver,
        uint256 paymentAmount,
        uint256 timestamp
    );
    
    event RideCancelled(
        uint256 indexed rideId,
        string reason,
        uint256 timestamp
    );
    
    event RefundIssued(
        uint256 indexed rideId,
        address indexed rider,
        uint256 amount,
        uint256 timestamp
    );
    
    // ==================== MODIFIERS ====================
    
    modifier onlyOwner() {
        _onlyOwner();
        _;
    }

    modifier onlyActiveDriver() {
        _onlyActiveDriver();
        _;
    }

    modifier rideExists(uint256 _rideId) {
        _rideExists(_rideId);
        _;
    }

    function _onlyOwner() internal view {
        require(msg.sender == contractOwner, "Only owner can call this function");
    }

    function _onlyActiveDriver() internal view {
        require(drivers[msg.sender].isActive, "Driver not registered or inactive");
    }

    function _rideExists(uint256 _rideId) internal view {
        require(_rideId > 0 && _rideId < rideIdCounter, "Ride does not exist");
    }
    
    // ==================== CONSTRUCTOR ====================
    
    constructor() {
        contractOwner = msg.sender;
    }
    
    // ==================== A. FUNGSI DATA PENGEMUDI ====================
    
    function registerDriver(
        string memory _name,
        string memory _licensePlate,
        string memory _vehicleType,
        uint256 _pricePerKm
    ) public {
        require(
            !isDriverRegistered[msg.sender],
            "Driver already registered"
        );
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(bytes(_licensePlate).length > 0, "License plate cannot be empty");
        require(_pricePerKm > 0, "Price per km must be greater than 0");
        
        drivers[msg.sender] = Driver({
            driverAddress: msg.sender,
            name: _name,
            licensePlate: _licensePlate,
            vehicleType: _vehicleType,
            pricePerKm: _pricePerKm,
            isActive: true,
            registrationTime: block.timestamp
        });
        
        driverAddresses.push(msg.sender);
        isDriverRegistered[msg.sender] = true;
        
        emit DriverRegistered(
            msg.sender,
            _name,
            _licensePlate,
            block.timestamp
        );
    }
    
    function getDriver(address _driverAddress)
        public
        view
        returns (Driver memory)
    {
        return drivers[_driverAddress];
    }
    
    function isDriverActive(address _driverAddress)
        public
        view
        returns (bool)
    {
        return drivers[_driverAddress].isActive;
    }
    
    /**
     * @dev Deactivate driver registration
     * @notice Driver can only deactivate if they have no active rides
     */
    function deactivateDriver() public {
        require(drivers[msg.sender].isActive, "Driver not active");
        
        // Check for active rides
        uint256[] memory myRides = driverRides[msg.sender];
        for (uint256 i = 0; i < myRides.length; i++) {
            RideStatus status = rides[myRides[i]].status;
            require(
                status == RideStatus.Finalized || status == RideStatus.Cancelled,
                "Cannot deactivate with active rides"
            );
        }
        
        drivers[msg.sender].isActive = false;
    }
    
    // ==================== B. FUNGSI PEMESANAN PERJALANAN ====================
    
    function requestRide(
        string memory _pickupLocation,
        string memory _destinationLocation,
        uint256 _estimatedDistance,
        uint256 _totalPrice,
        string memory _notes
    ) public returns (uint256) {
        require(
            bytes(_pickupLocation).length > 0,
            "Pickup location cannot be empty"
        );
        require(
            bytes(_destinationLocation).length > 0,
            "Destination location cannot be empty"
        );
        require(_totalPrice > 0, "Total price must be greater than 0");
        require(_estimatedDistance > 0, "Estimated distance must be greater than 0");
        
        uint256 newRideId = rideIdCounter;
        rideIdCounter++;
        
        rides[newRideId] = Ride({
            rideId: newRideId,
            rider: msg.sender,
            driver: address(0),
            pickupLocation: _pickupLocation,
            destinationLocation: _destinationLocation,
            estimatedDistance: _estimatedDistance,
            totalPrice: _totalPrice,
            status: RideStatus.Requested,
            createdTime: block.timestamp,
            fundedTime: 0,
            completedTime: 0,
            notes: _notes
        });
        
        riderRides[msg.sender].push(newRideId);
        
        emit RideRequested(
            newRideId,
            msg.sender,
            _pickupLocation,
            _destinationLocation,
            _totalPrice,
            block.timestamp
        );
        
        return newRideId;
    }
    
    function acceptRide(uint256 _rideId)
        public
        onlyActiveDriver
        rideExists(_rideId)
    {
        require(
            rides[_rideId].status == RideStatus.Requested,
            "Ride is not available for acceptance"
        );
        require(
            rides[_rideId].rider != msg.sender,
            "Driver cannot be the same as rider"
        );
        
        rides[_rideId].driver = msg.sender;
        rides[_rideId].status = RideStatus.Accepted;
        driverRides[msg.sender].push(_rideId);
        
        emit RideAccepted(_rideId, msg.sender, block.timestamp);
    }
    
    function fundRide(uint256 _rideId)
        public
        payable
        rideExists(_rideId)
    {
        require(
            rides[_rideId].rider == msg.sender,
            "Only rider can fund the ride"
        );
        require(
            rides[_rideId].status == RideStatus.Accepted,
            "Ride is not in Accepted status"
        );
        require(
            msg.value == rides[_rideId].totalPrice,
            "Payment amount does not match ride price"
        );
        
        escrowBalance[_rideId] = msg.value;
        rides[_rideId].status = RideStatus.Funded;
        rides[_rideId].fundedTime = block.timestamp;
        
        emit RideFunded(_rideId, msg.value, block.timestamp);
    }
    
    function startRide(uint256 _rideId)
        public
        onlyActiveDriver
        rideExists(_rideId)
    {
        require(
            rides[_rideId].status == RideStatus.Funded,
            "Ride is not in Funded status"
        );
        require(
            rides[_rideId].driver == msg.sender,
            "Only assigned driver can start the ride"
        );
        
        rides[_rideId].status = RideStatus.Started;
        
        emit RideStarted(_rideId, msg.sender, block.timestamp);
    }
    
    function completeRide(uint256 _rideId)
        public
        onlyActiveDriver
        rideExists(_rideId)
    {
        require(
            rides[_rideId].status == RideStatus.Started,
            "Ride is not in Started status"
        );
        require(
            rides[_rideId].driver == msg.sender,
            "Only assigned driver can complete the ride"
        );
        
        rides[_rideId].status = RideStatus.CompletedByDriver;
        rides[_rideId].completedTime = block.timestamp;
        
        emit RideCompletedByDriver(_rideId, block.timestamp);
    }
    
    function confirmArrival(uint256 _rideId)
        public
        rideExists(_rideId)
    {
        require(
            rides[_rideId].rider == msg.sender,
            "Only rider can confirm arrival"
        );
        require(
            rides[_rideId].status == RideStatus.CompletedByDriver,
            "Ride is not completed by driver yet"
        );
        
        uint256 totalAmount = escrowBalance[_rideId];
        uint256 platformFee = (totalAmount * platformFeePercentage) / 100;
        uint256 driverPayment = totalAmount - platformFee;
        
        escrowBalance[_rideId] = 0;
        rides[_rideId].status = RideStatus.Finalized;
        
        (bool successDriver, ) = rides[_rideId].driver.call{value: driverPayment}("");
        require(successDriver, "Payment to driver failed");
        
        (bool successOwner, ) = contractOwner.call{value: platformFee}("");
        require(successOwner, "Platform fee transfer failed");
        
        emit RideFinalized(
            _rideId,
            rides[_rideId].driver,
            driverPayment,
            block.timestamp
        );
    }
    
    function cancelRide(uint256 _rideId, string memory _reason)
        public
        rideExists(_rideId)
    {
        require(
            rides[_rideId].rider == msg.sender || rides[_rideId].driver == msg.sender,
            "Only rider or driver can cancel the ride"
        );
        require(
            rides[_rideId].status != RideStatus.Finalized &&
            rides[_rideId].status != RideStatus.Cancelled,
            "Cannot cancel finalized or already cancelled ride"
        );
        
        if (rides[_rideId].status == RideStatus.Funded) {
            uint256 refundAmount = escrowBalance[_rideId];
            escrowBalance[_rideId] = 0;
            
            (bool success, ) = rides[_rideId].rider.call{value: refundAmount}("");
            require(success, "Refund failed");
            
            emit RefundIssued(_rideId, rides[_rideId].rider, refundAmount, block.timestamp);
        }
        
        rides[_rideId].status = RideStatus.Cancelled;
        emit RideCancelled(_rideId, _reason, block.timestamp);
    }
    
    // ==================== C. QUERY FUNCTIONS ====================
    
    function getRide(uint256 _rideId)
        public
        view
        rideExists(_rideId)
        returns (Ride memory)
    {
        return rides[_rideId];
    }
    
    function getRiderRides(address _rider)
        public
        view
        returns (uint256[] memory)
    {
        return riderRides[_rider];
    }
    
    function getDriverRides(address _driver)
        public
        view
        returns (uint256[] memory)
    {
        return driverRides[_driver];
    }
    
    function getEscrowBalance(uint256 _rideId)
        public
        view
        rideExists(_rideId)
        returns (uint256)
    {
        return escrowBalance[_rideId];
    }
    
    function getRideIdCounter() public view returns (uint256) {
        return rideIdCounter;
    }
    
    function getAllDriverAddresses() public view returns (address[] memory) {
        return driverAddresses;
    }
    
    function getDriverCount() public view returns (uint256) {
        return driverAddresses.length;
    }
    
    function setPlatformFee(uint256 _newFeePercentage) public onlyOwner {
        require(_newFeePercentage <= 100, "Fee percentage cannot exceed 100");
        platformFeePercentage = _newFeePercentage;
    }
    
    receive() external payable {
        // Contract dapat menerima ETH
    }
}

