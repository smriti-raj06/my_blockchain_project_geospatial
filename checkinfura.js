const Web3 = require("web3");
require("dotenv").config();

const INFURA_URL = `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`;
const web3 = new Web3(INFURA_URL);

async function check() {
  try {
    const block = await web3.eth.getBlockNumber();
    console.log("✅ Connected! Latest block:", block);
  } catch (err) {
    console.error("❌ Connection failed:", err.message);
  }
}

check();
