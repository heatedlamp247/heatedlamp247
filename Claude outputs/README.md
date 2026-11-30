<div align="center">

# 💻 Active Directory Home Lab

**Building a virtual Windows domain from scratch: domain controller, client, users and networking**

![Windows Server 2019](https://img.shields.io/badge/Windows_Server-2019-0078D6?style=for-the-badge&logo=windows&logoColor=white)
![Windows 10](https://img.shields.io/badge/Windows_10-Pro-0078D6?style=for-the-badge&logo=windows&logoColor=white)
![VirtualBox](https://img.shields.io/badge/VirtualBox-183A61?style=for-the-badge&logo=virtualbox&logoColor=white)
![PowerShell](https://img.shields.io/badge/PowerShell-5391FE?style=for-the-badge&logo=powershell&logoColor=white)

📺 *Based on [this video walkthrough](https://www.youtube.com/watch?v=MHsI8hJmggI&t=3s)*

</div>

---

## 📑 Table of Contents

- [📖 Project Summary](#-project-summary)
- [🧰 Tech Stack](#-tech-stack)
- [🗄️ Virtual Network Overview](#️-virtual-network-overview)
- [💥 Resolved Issues](#-resolved-issues)
- [📊 Future Ambitions](#-future-ambitions)

---

## 📖 Project Summary

| Status | Milestone |
| :---: | :--- |
| ✅ | Set up **Windows Server 2019** and **Windows 10 Pro** virtual machines |
| ✅ | Created a **domain controller (DC)** and a **client** in VirtualBox |
| ✅ | Built a custom domain with several **non-admin users** and one **admin user** |
| ✅ | Installed roles and services: **AD DS, DHCP, DNS, Remote Access** and more |
| ✅ | Configured a virtual domain network following the video |
| ✅ | Set up an **external adapter** for internet access and an **internal adapter** that serves clients |
| ✅ | Modified a **PowerShell script** to create **1,000 non-admin user accounts** in the domain |

---

## 🧰 Tech Stack

<table>
  <tr>
    <th>🖥️ Platforms</th>
    <th>⚙️ Server Roles</th>
    <th>🛠️ Tools</th>
  </tr>
  <tr>
    <td>
      • Windows Server 2019<br>
      • Windows 10 Pro<br>
      • Oracle VirtualBox
    </td>
    <td>
      • Active Directory Domain Services<br>
      • DHCP<br>
      • DNS<br>
      • Remote Access (RAS/NAT)
    </td>
    <td>
      • PowerShell<br>
      • <code>ipconfig</code><br>
      • Server Manager
    </td>
  </tr>
</table>

---

## 🗄️ Virtual Network Overview

<div align="center">

<img width="965" height="567" alt="Virtual network diagram" src="https://github.com/user-attachments/assets/071bb0f5-c61b-4eb3-aef9-d64ed24d5517" />

<sub>🖼️ <a href="https://www.youtube.com/watch?v=MHsI8hJmggI&t=3s">Image credit</a></sub>

</div>

---

## 💥 Resolved Issues

<details>
<summary><b>🌐 Domain and default gateway not showing in <code>ipconfig</code></b></summary>
<br>

> [!WARNING]
> **Symptom:** Running `ipconfig` didn't show the domain or the default gateway.

- **Impact:** The domain controller had internet, but the client, though connected to the network, did not.

</details>

<details>
<summary><b>🖤 VM screen frozen or black</b></summary>
<br>

> [!WARNING]
> **Symptom:** The virtual machine's screen looked frozen or went black.

- **Cause:** A CPU core scaling issue in VirtualBox. Adding *more* CPU cores actually made the VM *slower*.

> [!TIP]
> If a VM looks frozen, try **lowering** the number of CPU cores before adding more.

</details>

---

## 📊 Future Ambitions

> [!NOTE]
> This is my first time working with Active Directory, so please bear with me as I learn! 🙂

- [ ] 🏢 Add more features you'd find in a real IT department
- [ ] 📦 Manage which applications are installed on each client
- [ ] ➕ Deploy specific applications to specific clients
- [ ] 🔒 Limit settings and privileges

---

<div align="center">

⭐ *If you found this helpful, feel free to star the repo!* ⭐

</div>
