// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title RentalAgreement
 * @author Blockchain Rental System
 * @notice This contract stores and manages rental agreements on the blockchain.
 *         It stores a cryptographic hash of the agreement document to prevent tampering.
 * @dev Deployed on Polygon Mumbai Testnet
 */
contract RentalAgreement {

    // ============================================================
    //  STRUCTS
    // ============================================================

    /**
     * @notice Represents a single rental agreement
     * @dev agreementHash is SHA-256 of the PDF file (hex string)
     *      ipfsHash is the IPFS CID where the actual document is stored
     */
    struct Agreement {
        address landlord;       // Wallet address of the landlord
        address tenant;         // Wallet address of the tenant
        string agreementHash;   // SHA-256 hash of the agreement document
        string ipfsHash;        // IPFS CID (Content Identifier) of stored document
        uint256 timestamp;      // Unix timestamp when agreement was created
        bool isSigned;          // Whether tenant has signed the agreement
        uint256 signedAt;       // Unix timestamp when tenant signed
        bool isActive;          // Whether the agreement is still active
        uint256 expiryDate;     // Optional expiry date (0 = no expiry)
        string propertyAddress; // Physical address of the rental property
        uint256 monthlyRent;    // Monthly rent in Wei (smallest ETH/MATIC unit)
    }

    // ============================================================
    //  STATE VARIABLES
    // ============================================================

    /// @notice Array storing all rental agreements
    Agreement[] public agreements;

    /// @notice Contract owner (admin)
    address public owner;

    /// @notice Mapping to track agreements by landlord
    mapping(address => uint256[]) public landlordAgreements;

    /// @notice Mapping to track agreements by tenant
    mapping(address => uint256[]) public tenantAgreements;

    /// @notice Mapping to prevent duplicate agreement hashes
    mapping(string => bool) public hashExists;

    // ============================================================
    //  EVENTS
    // ============================================================

    /**
     * @notice Emitted when a new rental agreement is created
     * @param agreementId Index of the agreement in the array
     * @param landlord Address of the landlord
     * @param tenant Address of the tenant
     * @param agreementHash SHA-256 hash of the document
     * @param ipfsHash IPFS CID of the document
     * @param timestamp Creation time
     */
    event AgreementCreated(
        uint256 indexed agreementId,
        address indexed landlord,
        address indexed tenant,
        string agreementHash,
        string ipfsHash,
        uint256 timestamp
    );

    /**
     * @notice Emitted when a tenant signs an agreement
     * @param agreementId Index of the signed agreement
     * @param tenant Address of the tenant who signed
     * @param signedAt Timestamp of signing
     */
    event AgreementSigned(
        uint256 indexed agreementId,
        address indexed tenant,
        uint256 signedAt
    );

    /**
     * @notice Emitted when an agreement is deactivated
     * @param agreementId Index of the deactivated agreement
     * @param deactivatedBy Address who deactivated it
     */
    event AgreementDeactivated(
        uint256 indexed agreementId,
        address indexed deactivatedBy
    );

    // ============================================================
    //  MODIFIERS
    // ============================================================

    /// @notice Restricts function to contract owner
    modifier onlyOwner() {
        require(msg.sender == owner, "RentalAgreement: Caller is not the owner");
        _;
    }

    /// @notice Validates that an agreement ID exists
    modifier validAgreementId(uint256 agreementId) {
        require(agreementId < agreements.length, "RentalAgreement: Agreement does not exist");
        _;
    }

    // ============================================================
    //  CONSTRUCTOR
    // ============================================================

    constructor() {
        owner = msg.sender;
    }

    // ============================================================
    //  MAIN FUNCTIONS
    // ============================================================

    /**
     * @notice Creates a new rental agreement on the blockchain
     * @dev Only the landlord (msg.sender) can create an agreement
     * @param tenant The wallet address of the tenant
     * @param agreementHash SHA-256 hash of the rental agreement PDF
     * @param ipfsHash IPFS CID where the actual document is stored
     * @param propertyAddress Physical address of the rental property
     * @param monthlyRent Monthly rent amount in Wei
     * @param expiryDate Unix timestamp for agreement expiry (0 for no expiry)
     * @return agreementId The ID of the newly created agreement
     */
    function createAgreement(
        address tenant,
        string memory agreementHash,
        string memory ipfsHash,
        string memory propertyAddress,
        uint256 monthlyRent,
        uint256 expiryDate
    ) public returns (uint256 agreementId) {
        // Validation checks
        require(tenant != address(0), "RentalAgreement: Invalid tenant address");
        require(tenant != msg.sender, "RentalAgreement: Landlord cannot be tenant");
        require(bytes(agreementHash).length > 0, "RentalAgreement: Agreement hash cannot be empty");
        require(bytes(ipfsHash).length > 0, "RentalAgreement: IPFS hash cannot be empty");
        require(!hashExists[agreementHash], "RentalAgreement: Agreement with this hash already exists");

        // Create the new agreement
        agreementId = agreements.length;

        agreements.push(Agreement({
            landlord: msg.sender,
            tenant: tenant,
            agreementHash: agreementHash,
            ipfsHash: ipfsHash,
            timestamp: block.timestamp,
            isSigned: false,
            signedAt: 0,
            isActive: true,
            expiryDate: expiryDate,
            propertyAddress: propertyAddress,
            monthlyRent: monthlyRent
        }));

        // Mark this hash as used to prevent duplicates
        hashExists[agreementHash] = true;

        // Track agreement by landlord and tenant
        landlordAgreements[msg.sender].push(agreementId);
        tenantAgreements[tenant].push(agreementId);

        // Emit creation event
        emit AgreementCreated(
            agreementId,
            msg.sender,
            tenant,
            agreementHash,
            ipfsHash,
            block.timestamp
        );

        return agreementId;
    }

    /**
     * @notice Allows the tenant to sign an agreement
     * @dev Only the designated tenant can sign their agreement
     * @param agreementId The ID of the agreement to sign
     */
    function signAgreement(uint256 agreementId)
        public
        validAgreementId(agreementId)
    {
        Agreement storage agreement = agreements[agreementId];

        // Only the designated tenant can sign
        require(
            msg.sender == agreement.tenant,
            "RentalAgreement: Only the designated tenant can sign this agreement"
        );
        require(!agreement.isSigned, "RentalAgreement: Agreement is already signed");
        require(agreement.isActive, "RentalAgreement: Agreement is no longer active");

        // Check if agreement has not expired
        if (agreement.expiryDate > 0) {
            require(
                block.timestamp <= agreement.expiryDate,
                "RentalAgreement: Agreement has expired"
            );
        }

        // Mark as signed
        agreement.isSigned = true;
        agreement.signedAt = block.timestamp;

        // Emit signing event
        emit AgreementSigned(agreementId, msg.sender, block.timestamp);
    }

    /**
     * @notice Retrieves full details of a specific agreement
     * @param agreementId The ID of the agreement to retrieve
     * @return The complete Agreement struct
     */
    function getAgreement(uint256 agreementId)
        public
        view
        validAgreementId(agreementId)
        returns (Agreement memory)
    {
        return agreements[agreementId];
    }

    /**
     * @notice Returns the total number of agreements stored
     * @return count Total number of agreements
     */
    function getAgreementCount() public view returns (uint256 count) {
        return agreements.length;
    }

    /**
     * @notice Verifies if a document hash matches a stored agreement
     * @param agreementId The ID of the agreement to verify against
     * @param documentHash SHA-256 hash of the document to verify
     * @return isValid True if hashes match, false otherwise
     */
    function verifyAgreement(uint256 agreementId, string memory documentHash)
        public
        view
        validAgreementId(agreementId)
        returns (bool isValid)
    {
        Agreement memory agreement = agreements[agreementId];
        return keccak256(bytes(agreement.agreementHash)) == keccak256(bytes(documentHash));
    }

    /**
     * @notice Gets all agreement IDs created by a specific landlord
     * @param landlord Address of the landlord
     * @return Array of agreement IDs
     */
    function getLandlordAgreements(address landlord)
        public
        view
        returns (uint256[] memory)
    {
        return landlordAgreements[landlord];
    }

    /**
     * @notice Gets all agreement IDs for a specific tenant
     * @param tenant Address of the tenant
     * @return Array of agreement IDs
     */
    function getTenantAgreements(address tenant)
        public
        view
        returns (uint256[] memory)
    {
        return tenantAgreements[tenant];
    }

    /**
     * @notice Deactivates an agreement (can only be done by landlord or owner)
     * @param agreementId The ID of the agreement to deactivate
     */
    function deactivateAgreement(uint256 agreementId)
        public
        validAgreementId(agreementId)
    {
        Agreement storage agreement = agreements[agreementId];

        require(
            msg.sender == agreement.landlord || msg.sender == owner,
            "RentalAgreement: Only landlord or owner can deactivate"
        );
        require(agreement.isActive, "RentalAgreement: Agreement is already inactive");

        agreement.isActive = false;

        emit AgreementDeactivated(agreementId, msg.sender);
    }

    /**
     * @notice Check if a specific hash already exists on chain
     * @param hash The hash to check
     * @return exists True if hash exists
     */
    function checkHashExists(string memory hash) public view returns (bool exists) {
        return hashExists[hash];
    }
}
