# Cleanup Guide

## Removing old directories

Both `client` and `server` directories have been successfully copied to `frontend` and `backend`. You can safely remove them.

### Option 1: Using PowerShell (Admin)
```powershell
cd C:\Users\ADMIN\Opus\badminton-booking
Remove-Item -Path client -Recurse -Force
Remove-Item -Path server -Recurse -Force
```

### Option 2: Using Command Prompt (Admin)
```cmd
cd C:\Users\ADMIN\Opus\badminton-booking
rmdir /s /q client
rmdir /s /q server
```

### Option 3: Manually
1. Open File Explorer
2. Navigate to `C:\Users\ADMIN\Opus\badminton-booking`
3. Right-click on `client` folder → Delete
4. Right-click on `server` folder → Delete

## Verify the rename worked

After cleanup, your directory should look like:
```
badminton-booking/
├── backend/      ✓ New backend location
├── frontend/     ✓ New frontend location
├── README.md
└── CLEANUP.md
```

All configurations have been updated to use `backend` and `frontend` instead of `server` and `client`.
