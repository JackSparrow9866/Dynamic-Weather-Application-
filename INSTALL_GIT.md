# 📥 Git Installation Guide for Windows

Git is required to deploy your Dynamic Weather Application to GitHub. Here's how to install it:

## 🚀 Method 1: Install Git (Recommended)

### Step 1: Download Git

1. Go to [git-scm.com](https://git-scm.com/download/win)
2. Click **"Download for Windows"**
3. The download should start automatically

### Step 2: Install Git

1. **Run the downloaded installer** (Git-2.x.x-64-bit.exe)
2. **Accept the license** → Click "Next"
3. **Installation location** → Keep default → Click "Next"
4. **Select components** → Keep defaults → Click "Next"
5. **Start Menu folder** → Keep default → Click "Next"
6. **Default editor** → Keep "Use Vim" or select "Use Notepad++" → Click "Next"
7. **Initial branch name** → Select "Override" and use "main" → Click "Next"
8. **PATH environment** → Select "Git from the command line and also from 3rd-party software" → Click "Next"
9. **SSH executable** → Keep "Use bundled OpenSSH" → Click "Next"
10. **HTTPS transport** → Keep "Use the OpenSSL library" → Click "Next"
11. **Line ending conversions** → Keep "Checkout Windows-style, commit Unix-style" → Click "Next"
12. **Terminal emulator** → Keep "Use MinTTY" → Click "Next"
13. **Git pull behavior** → Keep "Default (fast-forward or merge)" → Click "Next"
14. **Credential helper** → Keep "Git Credential Manager" → Click "Next"
15. **Extra options** → Keep defaults → Click "Next"
16. **Experimental features** → Leave unchecked → Click "Install"

### Step 3: Verify Installation

1. **Close and reopen** PowerShell/Command Prompt
2. **Test Git:**
   ```cmd
   git --version
   ```
   You should see something like: `git version 2.x.x.windows.1`

### Step 4: Configure Git

```cmd
git config --global user.name "Drona-Balasara"
git config --global user.email "your-email@example.com"
```

## 🖥️ Method 2: GitHub Desktop (Easier Alternative)

If command line seems complicated, use GitHub Desktop:

### Step 1: Download GitHub Desktop

1. Go to [desktop.github.com](https://desktop.github.com/)
2. Click **"Download for Windows"**

### Step 2: Install and Setup

1. **Run the installer**
2. **Sign in** with your GitHub account
3. **Configure Git** (it does this automatically)

### Step 3: Use GUI Instead of Commands

- Create repositories with clicks
- Commit changes visually
- Push to GitHub with buttons

## ✅ After Git Installation

Once Git is installed, you can run:

```cmd
# Test if Git works
git --version

# Deploy your app
deploy-now.bat
```

## 🆘 Troubleshooting

### "git is not recognized" Error

- **Restart your terminal** after installation
- **Check PATH:** Git should be in your system PATH
- **Reinstall Git** with "Add Git to PATH" option selected

### Installation Fails

- **Run as Administrator:** Right-click installer → "Run as administrator"
- **Disable antivirus** temporarily during installation
- **Download again:** Sometimes files get corrupted

### Still Having Issues?

Use **GitHub Desktop** instead - it's much easier and doesn't require command line knowledge.

## 🚀 Ready to Deploy?

After installing Git:

1. **Restart your terminal**
2. **Run:** `git --version` to verify
3. **Deploy:** Run `deploy-now.bat`
4. **Your app will be live** at: https://Drona-Balasara.github.io/dynamic-weather-application

---

**Need help?** GitHub Desktop is the easiest option if you're not comfortable with command line tools!
