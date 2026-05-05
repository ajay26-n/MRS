import Web3 from "web3";
import fs from "fs";

const web3 = new Web3("http://127.0.0.1:8545");

const abi = JSON.parse(
  fs.readFileSync("../blockchain/MedicalRecordABI.json", "utf8")
);

const address = fs
  .readFileSync("../blockchain/contractAddress.txt", "utf8")
  .trim();

const contract = new web3.eth.Contract(abi, address);

const run = async () => {
  const code = await web3.eth.getCode(address);
  console.log("Bytecode length:", code.length);

  const accounts = await web3.eth.getAccounts();

  console.log("Storing record 1...");
  await contract.methods
    .storeRecord(1, "hash123")
    .send({
      from: accounts[0],
      gas: 300000,
    });

  console.log("Reading record 1...");
  const result = await contract.methods
    .getRecord(1)
    .call();

  console.log("Result:", result);
};

run();