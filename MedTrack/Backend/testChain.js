import { contract } from "./blockchain/contract.js";

const test = async () => {
  try {
    const data = await contract.methods.getRecord(1).call();
    console.log("Blockchain record:", data);
  } catch (err) {
    console.error("Blockchain error:", err);
  }
};

test();