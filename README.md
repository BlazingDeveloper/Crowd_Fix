# CrowdFix – Decentralized Civic Reporting and Accountability Platform

CrowdFix is a Web3-based civic engagement platform that allows citizens to report real-world issues while ensuring transparency, accountability, and trust through blockchain technology on Aptos.

---

## Overview

CrowdFix is designed to improve how civic issues are reported and resolved. It enables citizens to raise concerns such as road damage, water supply issues, electricity problems, and waste management, while allowing authorities to verify and act on them transparently.

---

## Key Highlights

* Report civic issues across multiple categories
* View issues in a real time public feed
* Government verification dashboard for authorities
* Leaderboard based on verified impact
* Gamification through streaks, points, and badges
* Blockchain-based reward system using Aptos
* Escalation system for unresolved issues

---

## Problem

Traditional complaint systems often suffer from a lack of transparency and accountability. Complaints are frequently ignored or delayed, and there is no clear way for citizens to track progress or ensure action is taken. Additionally, there are no incentives for active civic participation.

---

## Solution

CrowdFix addresses these challenges by making complaints publicly visible and introducing a structured verification workflow. It integrates blockchain to ensure trust and immutability, while also encouraging participation through a reward and gamification system.

---

## Architecture

```text
User → React Application → Role-based Access  
     ↓  
Gamification Engine  
     ↓  
Aptos Smart Contract (Rewards)
```

---

## Technology Stack

### Frontend

* React (Hooks)
* JavaScript (ES6+)
* Tailwind CSS

### Blockchain

* Aptos Blockchain
* Move Smart Contracts

### Backend / Data

* Mock JSON (can be extended to Firebase or a custom backend)

### Authentication

* Email-based login
* Role-based access (Citizen and Government)

---

## User Roles

### Citizen

* Report civic issues
* Earn points, badges, and streaks
* View leaderboard and personal profile
* File escalations for unresolved issues

### Government (Admin)

* Verify or reject reported issues
* Mark issues as resolved
* Manage escalations
* Access the government dashboard

---

## Features

### Civic Issue Reporting

Users can submit issues with details such as description, category, and images. These issues are immediately visible in the public feed.

### Government Verification

Authorities can verify, reject, or mark issues as resolved. Verified actions trigger rewards for users.

### Leaderboard System

Users are ranked based on their verified contributions and impact.

### Gamification

The platform includes a streak system, points, and achievements to encourage continuous engagement.

### Reward System

Users receive rewards for reporting issues, successful verification, and resolution. This is powered by Aptos smart contracts.

### Escalation System

If an issue is not resolved within a reasonable time, users can escalate it, increasing its priority in the system.

---

## Getting Started

### Prerequisites

* Node.js (version 14 or above)
* npm or yarn

### Installation

```bash
git clone https://github.com/BlazingDeveloper/Crowd_Fix.git
cd Crowd_Fix
npm install
npm start
```

The application will run on: http://localhost:3000

---

## Blockchain Integration

The Aptos smart contract is responsible for managing rewards securely. It ensures controlled distribution of tokens, prevents unauthorized transactions, and maintains a reward vault.

---

## Screenshots

Add screenshots of the following:

* Homepage or issue feed
* Issue reporting interface
* Leaderboard
* Government dashboard

---

## Future Enhancements

* Wallet based authentication
* Geo tagged issue reporting
* Analytics dashboard
* Mobile application
* Backend integration with Firebase or custom APIs

---

## Hackathon Project

This project was developed as part of an Aptos hackathon to improve transparency and accountability in civic systems.

---

## Contributing

To contribute:

* Fork the repository
* Create a new branch
* Make your changes
* Submit a pull request

---

## License
