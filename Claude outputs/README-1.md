<div align="center">

# 🗃️ Samba File Share

**Ubuntu Server ⇄ Windows Client: sharing files across a virtual internal network**

![Ubuntu Server](https://img.shields.io/badge/Ubuntu_Server-E95420?style=for-the-badge&logo=ubuntu&logoColor=white)
![Windows](https://img.shields.io/badge/Windows_Client-0078D6?style=for-the-badge&logo=windows&logoColor=white)
![Samba](https://img.shields.io/badge/Samba-SMB-4A4A4A?style=for-the-badge&logo=linux&logoColor=white)
![VirtualBox](https://img.shields.io/badge/VirtualBox-183A61?style=for-the-badge&logo=virtualbox&logoColor=white)
![SSH](https://img.shields.io/badge/SSH-000000?style=for-the-badge&logo=gnubash&logoColor=white)

📺 *Based on [this video walkthrough](https://www.youtube.com/watch?v=y7esIzzkzSE)*

</div>

---

## 📑 Table of Contents

- [🧩 Prerequisites](#-prerequisites)
- [🔧 Project Overview](#-project-overview)
- [📁 Project Summary](#-project-summary)
- [🗄️ File Sharing Walkthrough](#️-file-sharing-walkthrough)
- [📊 Future Ambitions](#-future-ambitions)

---

## 🧩 Prerequisites

> [!IMPORTANT]
> This project builds on my **[Active Directory Home Lab](https://github.com/heatedlamp247/activedir)**. Set that up first.

| | Requirement |
| :---: | :--- |
| 🖥️ | **VirtualBox** |
| 🌐 | An **internal network** |
| 🏢 | **Active Directory** with a **domain controller** |
| 🐧 | An **Ubuntu Server** VM and a **Windows client** on that internal network |

---

## 🔧 Project Overview

> [!NOTE]
> **Goal:** Set up a file share so files (starting with a simple text file) can be shared across a virtual internal network, with changes from either side visible on both the **Windows client** and the **Ubuntu Server**.

```
   🐧 Ubuntu Server  ◀──── Samba (SMB) ────▶  🪟 Windows Client
          ▲
          │ SSH
   💻 Host PC
```

---

## 📁 Project Summary

| Status | Milestone |
| :---: | :--- |
| ✅ | Reused my existing **Active Directory** and **internal network** for file sharing |
| ✅ | Installed **Samba** on Ubuntu Server |
| ✅ | Connected to Ubuntu Server over **SSH** from my host PC |
| ✅ | Added Ubuntu Server to my internal network with a **second virtual network adapter** in VirtualBox, set to *Internal Network* |

---

## 🗄️ File Sharing Walkthrough

### 🗺️ Network Overview

<p align="center">
  <img src="https://github.com/user-attachments/assets/f2b71c3c-4838-4877-aaa7-17ebf17bb51a" alt="An overview of my virtual network used for this project" width="730">
  <br>
  <sub>The virtual network used for this project</sub>
</p>

### 🐧 ➜ 🪟 &nbsp;Linux to Windows

<table>
  <tr>
    <td align="center" width="33%">
      <b>1️⃣ Edit on Ubuntu</b><br><br>
      <img src="https://github.com/user-attachments/assets/0b5e81ca-cdc5-41ce-8bec-3311ce14a784" alt="Saving my changes to the shared text file in Linux"><br>
      <sub>Saving changes to the shared text file in Linux</sub>
    </td>
    <td align="center" width="33%">
      <b>2️⃣ Find the share</b><br><br>
      <img src="https://github.com/user-attachments/assets/da12e51a-103d-4cbb-b035-4379f5be2a14" alt="The Ubuntu Server viewed from the Windows client file explorer"><br>
      <sub>The Ubuntu Server in Windows File Explorer</sub>
    </td>
    <td align="center" width="33%">
      <b>3️⃣ View on Windows</b><br><br>
      <img src="https://github.com/user-attachments/assets/7eaf2383-0fe5-47a8-b858-740ed33710c6" alt="Viewing changes made by Ubuntu Server on the Windows client"><br>
      <sub>Ubuntu's changes showing up on the Windows client</sub>
    </td>
  </tr>
</table>

### 🪟 ➜ 🐧 &nbsp;Windows to Linux

<table>
  <tr>
    <td align="center" width="50%">
      <b>1️⃣ Edit on Windows</b><br><br>
      <img src="https://github.com/user-attachments/assets/84f3c567-4e20-4803-bd2e-52143b6ac228" alt="Writing out changes on the Windows side"><br>
      <sub>Writing changes on the Windows side</sub>
    </td>
    <td align="center" width="50%">
      <b>2️⃣ View on Ubuntu</b><br><br>
      <img src="https://github.com/user-attachments/assets/2a332738-e308-4ec9-9470-454c1a830406" alt="Viewing those changes on Ubuntu Server"><br>
      <sub>Those changes showing up on Ubuntu Server</sub>
    </td>
  </tr>
</table>

<sub>✏️ <i>Yes, I accidentally capitalized the "I" in "WIndows" in these screenshots.</i> 🙃</sub>

> [!TIP]
> Click any screenshot to open it full size.

---

## 📊 Future Ambitions

- [ ] 📄 Share more than a simple text file
  - This needs a file format that both operating systems can **edit**, not just view

> [!NOTE]
> **Side note:** I managed the Ubuntu Server over **SSH** from my host PC instead of working in the VM console directly.

---

<div align="center">

🔗 **Related project:** [💻 Active Directory Home Lab](https://github.com/heatedlamp247/activedir)

⭐ *If you found this helpful, feel free to star the repo!* ⭐

</div>
