## Display Scaling Quick Reference 
#### [windows 125 % scale]

* **Baseline (`100%` effective scale):**
  `Win 125% * Chrome 80% = Win 100% * Chrome 100%`
* **Simulating `150%` Laptop Scaling:**
  `Win 125% * Chrome 120% = Win 150% * Chrome 100%`

---

## Map Remote Server as Network Drive (Windows SSHFS)

```cmd
net use Z: \\sshfs\<username>@<server ip>
```

---

## Publish Spatie Laravel Permission Assets

```bash
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
```
