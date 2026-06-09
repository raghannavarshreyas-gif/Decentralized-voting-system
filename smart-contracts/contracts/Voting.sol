pragma solidity ^0.8.0;

contract Voting {
    struct Candidate {
        uint id;
        string name;
        string party;
        uint voteCount;
    }
    struct Voter {
        bool isRegistered;
        bool hasVoted;
        uint votedCandidateId;
    }
    
    address public admin;
    mapping(address => Voter) public voters;
    mapping(uint => Candidate) public candidates;
    uint public candidatesCount;
    bool public votingOpen = true; // Open by default for easier demo setup
    
    // Map voter address to the keccak256 hash of their "voterId:secretKey"
    mapping(address => bytes32) public voterCredentialHashes;
    
    event VoteCast(address indexed voter, uint indexed candidateId);
    event VoterRegistered(address indexed voter);
    event VoterRegisteredWithHash(address indexed voter, bytes32 credentialHash);
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }
    modifier votingIsOpen() {
        require(votingOpen, "Voting is closed");
        _;
    }
    
    constructor() {
        admin = msg.sender;
    }
    
    function addCandidate(string memory name, string memory party) public onlyAdmin {
        candidatesCount++;
        candidates[candidatesCount] = Candidate(candidatesCount, name, party, 0);
    }
    
    function registerVoter(address voter) public onlyAdmin {
        voters[voter].isRegistered = true;
        emit VoterRegistered(voter);
    }
    
    function registerVoterWithHash(address voter, bytes32 credentialHash) public onlyAdmin {
        voters[voter].isRegistered = true;
        voterCredentialHashes[voter] = credentialHash;
        emit VoterRegisteredWithHash(voter, credentialHash);
    }
    
    function vote(uint candidateId) public votingIsOpen {
        require(voters[msg.sender].isRegistered, "Not registered");
        require(!voters[msg.sender].hasVoted, "Already voted");
        require(candidateId > 0 && candidateId <= candidatesCount, "Invalid candidate ID");
        
        voters[msg.sender].hasVoted = true;
        voters[msg.sender].votedCandidateId = candidateId;
        candidates[candidateId].voteCount++;
        emit VoteCast(msg.sender, candidateId);
    }
    
    function voteWithCredentials(uint candidateId, string memory voterId, string memory secretKey) public votingIsOpen {
        require(voters[msg.sender].isRegistered, "Not registered");
        require(!voters[msg.sender].hasVoted, "Already voted");
        require(candidateId > 0 && candidateId <= candidatesCount, "Invalid candidate ID");
        
        // Compute keccak256 hash of "voterId:secretKey"
        bytes32 computedHash = keccak256(abi.encodePacked(voterId, ":", secretKey));
        require(computedHash == voterCredentialHashes[msg.sender], "Invalid voter credentials");
        
        voters[msg.sender].hasVoted = true;
        voters[msg.sender].votedCandidateId = candidateId;
        candidates[candidateId].voteCount++;
        emit VoteCast(msg.sender, candidateId);
    }
    
    function toggleVoting() public onlyAdmin {
        votingOpen = !votingOpen;
    }
}
