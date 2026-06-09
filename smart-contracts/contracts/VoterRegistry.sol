pragma solidity ^0.8.0;

contract VoterRegistry {
    struct VoterInfo {
        bool isRegistered;
        string voterId;
        uint registeredAt;
    }
    
    address public admin;
    mapping(address => VoterInfo) public registry;
    uint public totalVoters;
    
    event VoterRegistered(address indexed voter, string voterId);
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }
    
    constructor() {
        admin = msg.sender;
    }
    
    function registerVoter(address voter, string memory voterId) public onlyAdmin {
        require(!registry[voter].isRegistered, "Voter already registered");
        registry[voter] = VoterInfo(true, voterId, block.timestamp);
        totalVoters++;
        emit VoterRegistered(voter, voterId);
    }
    
    function isRegistered(address voter) public view returns (bool) {
        return registry[voter].isRegistered;
    }
    
    function getVoterId(address voter) public view returns (string memory) {
        require(registry[voter].isRegistered, "Voter not registered");
        return registry[voter].voterId;
    }
}
