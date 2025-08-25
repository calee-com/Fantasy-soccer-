// models/wallet.js
const admin = require("firebase-admin");
const db = admin.database();
const txnModel = require("./txn"); // import transaction model

class Wallet {
  constructor(userId) {
    this.userId = userId;
    this.ref = db.ref("wallets").child(userId);
  }

  // Initialize wallet with default balance
  async createWallet(initialBalance = 0) {
    await this.ref.set({
      balance: initialBalance,
      createdAt: Date.now()
    });
    return { success: true, balance: initialBalance };
  }

  // Fetch wallet balance
  async getBalance() {
    const snapshot = await this.ref.get();
    if (!snapshot.exists()) {
      return { success: false, message: "Wallet not found" };
    }
    return { success: true, balance: snapshot.val().balance };
  }

  // Update balance (deposit/withdrawal)
  async updateBalance(amount, type = "deposit", description = "") {
    const current = await this.getBalance();
    let newBalance = (current.success ? current.balance : 0) + amount;

    if (newBalance < 0) {
      return { success: false, message: "Insufficient funds" };
    }

    // Update wallet balance
    await this.ref.update({
      balance: newBalance,
      updatedAt: Date.now()
    });

    // Auto log transaction in txn.js
    const txn = new txnModel(this.userId);
    await txn.createTransaction(amount, type, description);

    return { success: true, balance: newBalance };
  }
}

module.exports = Wallet;
