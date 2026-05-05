# 🔐 Portable Tamper-Proof Medical Record System (Blockchain-Inspired)

## 📌 Overview

This project is a secure medical record management system designed to ensure data integrity and prevent unauthorized modifications. It uses hashing techniques inspired by blockchain concepts to create a tamper-evident audit trail for patient records.

## 🚀 Features

* Secure storage and management of patient medical records
* SHA256-based hashing to ensure data integrity
* Hash chaining mechanism to detect tampering
* QR code-based system for easy and secure record sharing
* Structured backend for managing patient history and updates

## 🛠️ Tech Stack

* Backend: Python, Flask
* Database: PostgreSQL
* Security: SHA256 Hashing
* Additional: QR Code Integration

## ⚙️ How It Works

1. Patient records are stored in the PostgreSQL database
2. Each record is hashed using SHA256
3. Hash chaining links records to detect unauthorized changes
4. QR codes allow patients to securely access and share their records

## ▶️ How to Run

1. Clone the repository
2. Install dependencies:

   ```
   pip install -r requirements.txt
   ```
3. Configure PostgreSQL database
4. Run the Flask app:

   ```
   python app.py
   ```
5. Access the application in your browser

## 🔒 Security Highlights

* Ensures tamper-proof record storage
* Detects unauthorized data modification
* Provides verifiable audit trail


## 📌 Note

This project is a simplified blockchain-inspired system and does not use a full blockchain network.
