// models/txn.js
const admin = require("firebase-admin");
const db = admin.database();

class Transaction {
  constructor(userId) {
    this.userId = userId;
    this.ref = db.ref("transactions").child(userId);
  }

  // Log a transaction
  async createTransaction(amount, type = "deposit", description = "") {
    const txnId = this.ref.push().key;
    const txnData = {
      txnId,
      amount,
      type, // deposit | withdrawal
      description,
      timestamp: Date.now()
    };

    await this.ref.child(txnId).set(txnData);
    return txnData;
  }

  // Fetch all transactions for a user
  async getTransactions() {
    const snapshot = await this.ref.get();
    if (!snapshot.exists()) return [];
    return Object.values(snapshot.val());
  }
}

module.exports = Transaction;
